// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'gameload-secret-key';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'gameload',
    charset: 'utf8mb4'
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'الوصول مرفوض' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'رمز غير صالح' });
        }
        req.user = user;
        next();
    });
};

// Admin middleware
const requireAdmin = (req, res, next) => {
    if (!req.user.is_admin) {
        return res.status(403).json({ error: 'يجب أن تكون مسؤولاً للوصول إلى هذا المورد' });
    }
    next();
};

// API Routes

// Auth routes
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const [users] = await pool.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
        }

        const token = jwt.sign(
            { user_id: user.user_id, username: user.username, is_admin: user.is_admin },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                user_id: user.user_id,
                username: user.username,
                is_admin: user.is_admin
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'خطأ في الخادم' });
    }
});

// Games routes
app.get('/api/games', async (req, res) => {
    try {
        const { type, featured, search } = req.query;
        let query = `
            SELECT g.*, 
                   COUNT(p.package_id) as package_count
            FROM games g
            LEFT JOIN packages p ON g.game_id = p.game_id AND p.is_active = true
        `;
        const conditions = [];
        const params = [];

        if (type) {
            conditions.push('g.product_type = ?');
            params.push(type);
        }

        if (featured === 'true') {
            conditions.push('g.is_featured = true');
        }

        if (search) {
            conditions.push('g.title_ar LIKE ?');
            params.push(`%${search}%`);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' GROUP BY g.game_id ORDER BY g.is_featured DESC, g.title_ar';

        const [games] = await pool.execute(query, params);
        res.json(games);
    } catch (error) {
        console.error('Games fetch error:', error);
        res.status(500).json({ error: 'خطأ في جلب البيانات' });
    }
});

app.get('/api/games/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        
        const [games] = await pool.execute(
            `SELECT g.* FROM games g WHERE g.slug = ?`,
            [slug]
        );

        if (games.length === 0) {
            return res.status(404).json({ error: 'اللعبة غير موجودة' });
        }

        const game = games[0];

        // Get packages with active promotions
        const [packages] = await pool.execute(`
            SELECT p.*, 
                   pr.promo_id,
                   pr.new_price as promo_price,
                   pr.max_usage,
                   pr.current_usage,
                   pr.start_date,
                   pr.end_date
            FROM packages p
            LEFT JOIN promotions pr ON p.package_id = pr.package_id 
                AND pr.is_active = true 
                AND pr.start_date <= NOW() 
                AND pr.end_date >= NOW()
            WHERE p.game_id = ? AND p.is_active = true
            ORDER BY p.price_egp ASC
        `, [game.game_id]);

        res.json({ game, packages });
    } catch (error) {
        console.error('Game fetch error:', error);
        res.status(500).json({ error: 'خطأ في جلب البيانات' });
    }
});

// Packages routes
app.get('/api/packages/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const [packages] = await pool.execute(`
            SELECT p.*, 
                   g.title_ar as game_title,
                   g.slug as game_slug,
                   g.product_type,
                   pr.promo_id,
                   pr.new_price as promo_price,
                   pr.max_usage,
                   pr.current_usage
            FROM packages p
            JOIN games g ON p.game_id = g.game_id
            LEFT JOIN promotions pr ON p.package_id = pr.package_id 
                AND pr.is_active = true 
                AND pr.start_date <= NOW() 
                AND pr.end_date >= NOW()
            WHERE p.package_id = ?
        `, [id]);

        if (packages.length === 0) {
            return res.status(404).json({ error: 'الباقة غير موجودة' });
        }

        res.json(packages[0]);
    } catch (error) {
        console.error('Package fetch error:', error);
        res.status(500).json({ error: 'خطأ في جلب البيانات' });
    }
});

// Checkout route
app.post('/api/checkout', async (req, res) => {
    try {
        const { package_id, phone } = req.body;
        
        const [packages] = await pool.execute(`
            SELECT p.*, 
                   g.title_ar as game_title,
                   g.product_type,
                   pr.promo_id,
                   pr.new_price as promo_price
            FROM packages p
            JOIN games g ON p.game_id = g.game_id
            LEFT JOIN promotions pr ON p.package_id = pr.package_id 
                AND pr.is_active = true 
                AND pr.start_date <= NOW() 
                AND pr.end_date >= NOW()
            WHERE p.package_id = ?
        `, [package_id]);

        if (packages.length === 0) {
            return res.status(404).json({ error: 'الباقة غير موجودة' });
        }

        const package = packages[0];
        const finalPrice = package.promo_price || package.price_egp;

        // For digital cards, get an available code
        let cardCode = null;
        if (package.product_type !== 'DIRECT_TOPUP') {
            const [inventory] = await pool.execute(
                'SELECT * FROM card_inventory WHERE package_id = ? AND is_sold = false LIMIT 1',
                [package_id]
            );

            if (inventory.length === 0) {
                return res.status(400).json({ error: 'نفذت الكمية من هذا المنتج' });
            }

            cardCode = inventory[0].card_code;
        }

        res.json({
            package: {
                ...package,
                final_price: finalPrice
            },
            card_code: cardCode,
            phone: phone
        });
    } catch (error) {
        console.error('Checkout error:', error);
        res.status(500).json({ error: 'خطأ في عملية الشراء' });
    }
});

// Admin routes - Games management (DIRECT_TOPUP only)
app.get('/api/admin/games/direct-topup', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [games] = await pool.execute(
            'SELECT * FROM games WHERE product_type = "DIRECT_TOPUP" ORDER BY created_at DESC'
        );
        res.json(games);
    } catch (error) {
        console.error('Admin games fetch error:', error);
        res.status(500).json({ error: 'خطأ في جلب البيانات' });
    }
});

app.post('/api/admin/games/direct-topup', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { title_ar, slug, icon_url, is_featured } = req.body;
        
        const [result] = await pool.execute(
            'INSERT INTO games (title_ar, slug, product_type, icon_url, is_featured) VALUES (?, ?, "DIRECT_TOPUP", ?, ?)',
            [title_ar, slug, icon_url, is_featured || false]
        );

        res.json({ game_id: result.insertId, message: 'تم إضافة اللعبة بنجاح' });
    } catch (error) {
        console.error('Add game error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'الرابط المختصر موجود مسبقاً' });
        } else {
            res.status(500).json({ error: 'خطأ في إضافة اللعبة' });
        }
    }
});

// Similar routes for cards management, promotions, inventory...

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});