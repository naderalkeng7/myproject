// src/pages/Checkout.js
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Clock, CheckCircle } from 'lucide-react';

const Checkout = () => {
    const { packageId } = useParams();
    const navigate = useNavigate();
    const [packageData, setPackageData] = useState(null);
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchPackageData();
    }, [packageId]);

    const fetchPackageData = async () => {
        try {
            const response = await fetch(`/api/packages/${packageId}`);
            const data = await response.json();
            setPackageData(data);
        } catch (error) {
            console.error('Error fetching package:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckout = async () => {
        if (!phone.trim() || phone.length < 10) {
            alert('يرجى إدخال رقم هاتف صحيح');
            return;
        }

        setProcessing(true);
        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    package_id: packageId,
                    phone: phone
                })
            });

            const result = await response.json();

            if (response.ok) {
                // Create WhatsApp message
                const message = `مرحباً، أريد شراء الباقة التالية:
                
اللعبة: ${result.package.game_title}
الباقة: ${result.package.title_ar}
السعر: ${result.package.final_price} ج.م
${result.card_code ? `الكود: ${result.card_code}` : 'شحن مباشر'}

رقم الهاتف: ${phone}`;

                const whatsappUrl = `https://wa.me/+201234567890?text=${encodeURIComponent(message)}`;
                window.open(whatsappUrl, '_blank');
            } else {
                alert(result.error || 'حدث خطأ أثناء المعالجة');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('حدث خطأ أثناء المعالجة');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (!packageData) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <h2 className="text-2xl font-bold text-gray-900">الباقة غير موجودة</h2>
                <Link to="/" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
                    العودة للرئيسية
                </Link>
            </div>
        );
    }

    const hasPromo = packageData.promo_id;
    const finalPrice = hasPromo ? packageData.promo_price : packageData.price_egp;

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">إتمام الشراء</h1>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">تفاصيل الطلب</h2>
                
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                        <span className="text-gray-600">اللعبة:</span>
                        <span className="font-medium">{packageData.game_title}</span>
                    </div>
                    
                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                        <span className="text-gray-600">الباقة:</span>
                        <span className="font-medium">{packageData.title_ar}</span>
                    </div>
                    
                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                        <span className="text-gray-600">السعر:</span>
                        <div className="text-left">
                            {hasPromo && (
                                <span className="text-gray-400 line-through text-sm ml-2 block">
                                    {packageData.price_egp} ج.م
                                </span>
                            )}
                            <span className="text-2xl font-bold text-green-600">
                                {finalPrice} ج.م
                            </span>
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center py-3">
                        <span className="text-gray-600">نوع المنتج:</span>
                        <span className="font-medium">
                            {packageData.product_type === 'DIRECT_TOPUP' && 'شحن مباشر'}
                            {packageData.product_type === 'DIGITAL_CARD' && 'بطاقة رقمية'}
                            {packageData.product_type === 'PLATFORM_CARD' && 'بطاقة منصة'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">معلومات التوصيل</h2>
                
                <div className="mb-4">
                    <label className="block text-gray-700 mb-2 text-right">
                        رقم الهاتف *
                    </label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="أدخل رقم هاتفك"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                    />
                    <p className="text-sm text-gray-500 mt-1 text-right">
                        سنقوم بإرسال المنتج إلى هذا الرقم عبر واتساب
                    </p>
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                    <Shield className="w-5 h-5 ml-2" />
                    معلومات مهمة
                </h3>
                <ul className="text-blue-800 space-y-2 text-sm text-right">
                    <li className="flex items-start">
                        <CheckCircle className="w-4 h-4 ml-2 mt-0.5 flex-shrink-0" />
                        <span>الدفع عند الاستلام أو عبر التحويل البنكي</span>
                    </li>
                    <li className="flex items-start">
                        <CheckCircle className="w-4 h-4 ml-2 mt-0.5 flex-shrink-0" />
                        <span>التوصيل فوري بعد التأكد من الطلب</span>
                    </li>
                    <li className="flex items-start">
                        <CheckCircle className="w-4 h-4 ml-2 mt-0.5 flex-shrink-0" />
                        <span>ضمان استرجاع المبلغ في حال وجود أي مشكلة</span>
                    </li>
                </ul>
            </div>

            <button
                onClick={handleCheckout}
                disabled={processing}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 px-6 rounded-lg font-semibold text-lg flex items-center justify-center transition-colors duration-200"
            >
                {processing ? 'جاري المعالجة...' : 'إتمام الشراء عبر واتساب'}
                <ArrowRight className="w-5 h-5 mr-2" />
            </button>
        </div>
    );
};

export default Checkout;