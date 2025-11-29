// src/pages/Game.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, Tag, Shield, Clock } from 'lucide-react';

const Game = () => {
    const { slug } = useParams();
    const [game, setGame] = useState(null);
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchGameData();
    }, [slug]);

    const fetchGameData = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/games/${slug}`);
            const data = await response.json();
            setGame(data.game);
            setPackages(data.packages);
        } catch (error) {
            console.error('Error fetching game:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="grid gap-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-20 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!game) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <h2 className="text-2xl font-bold text-gray-900">اللعبة غير موجودة</h2>
                <Link to="/" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
                    العودة للرئيسية
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Game Header */}
            <div className="flex items-center mb-8">
                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center ml-4">
                    {game.icon_url ? (
                        <img 
                            src={game.icon_url} 
                            alt={game.title_ar}
                            className="w-12 h-12 object-contain"
                        />
                    ) : (
                        <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                            {game.title_ar.charAt(0)}
                        </div>
                    )}
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{game.title_ar}</h1>
                    <p className="text-gray-600 mt-1">
                        {game.product_type === 'DIRECT_TOPUP' && 'شحن مباشر'}
                        {game.product_type === 'DIGITAL_CARD' && 'بطاقة رقمية'}
                        {game.product_type === 'PLATFORM_CARD' && 'بطاقة منصة'}
                    </p>
                </div>
            </div>

            {/* Packages Grid */}
            <div className="grid gap-4 max-w-2xl">
                {packages.map(pkg => {
                    const hasPromo = pkg.promo_id && pkg.current_usage < pkg.max_usage;
                    const finalPrice = hasPromo ? pkg.promo_price : pkg.price_egp;
                    
                    return (
                        <div key={pkg.package_id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="font-semibold text-gray-900 text-lg">
                                        {pkg.title_ar}
                                    </h3>
                                    {hasPromo && (
                                        <div className="flex items-center mt-1">
                                            <Tag className="w-4 h-4 text-green-600 ml-1" />
                                            <span className="text-green-600 text-sm font-medium">
                                                عرض خاص
                                            </span>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="text-left">
                                    <div className="flex items-baseline">
                                        {hasPromo && (
                                            <span className="text-gray-400 line-through text-sm ml-2">
                                                {pkg.price_egp} ج.م
                                            </span>
                                        )}
                                        <span className="text-2xl font-bold text-gray-900">
                                            {finalPrice} ج.م
                                        </span>
                                    </div>
                                    {hasPromo && pkg.max_usage && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            متبقي {pkg.max_usage - pkg.current_usage} من العرض
                                        </p>
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-2 space-x-reverse">
                                    <Shield className="w-4 h-4 text-green-600" />
                                    <span className="text-xs text-gray-600">آمن 100%</span>
                                    <Clock className="w-4 h-4 text-blue-600" />
                                    <span className="text-xs text-gray-600">فوري</span>
                                </div>
                                
                                <Link
                                    to={`/checkout/${pkg.package_id}`}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center transition-colors duration-200"
                                >
                                    اشترِ الآن
                                    <ArrowRight className="w-4 h-4 mr-2" />
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>

            {packages.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">لا توجد باقات متاحة حالياً</p>
                </div>
            )}
        </div>
    );
};

export default Game;