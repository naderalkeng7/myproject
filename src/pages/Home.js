// src/pages/Home.js
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Star, 
  TrendingUp, 
  Gift, 
  Zap, 
  Shield, 
  Clock, 
  ArrowLeft,
  Sparkles,
  Crown,
  Medal
} from 'lucide-react';
import GameCard from '../components/GameCard';
import SearchResults from '../components/SearchResults';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const [games, setGames] = useState([]);
  const [featuredGames, setFeaturedGames] = useState([]);
  const [popularGames, setPopularGames] = useState([]);
  const [giftCardGames, setGiftCardGames] = useState([]);
  const [directTopupGames, setDirectTopupGames] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  // Fetch all games on component mount
  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/games');
      const data = await response.json();
      
      setGames(data);
      // Filter games for different sections
      setFeaturedGames(data.filter(game => game.is_featured));
      setPopularGames(data.slice(0, 8)); // Mock popular based on order
      setGiftCardGames(data.filter(game => 
        game.product_type === 'DIGITAL_CARD' || game.product_type === 'PLATFORM_CARD'
      ).slice(0, 6));
      setDirectTopupGames(data.filter(game => 
        game.product_type === 'DIRECT_TOPUP'
      ).slice(0, 6));
    } catch (error) {
      console.error('Error fetching games:', error);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search function
  const handleSearch = useCallback(async (query) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setSearchLoading(true);
    setShowSearchResults(true);

    try {
      const response = await fetch(`/api/games?search=${encodeURIComponent(query)}`);
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchResults(false);
  };

  // Section configuration
  const sections = [
    {
      id: 'featured',
      title: 'الألعاب المميزة',
      icon: <Crown className="w-6 h-6 text-yellow-500" />,
      games: featuredGames,
      emptyMessage: 'لا توجد ألعاب مميزة حالياً',
      gradient: 'from-yellow-50 to-orange-50'
    },
    {
      id: 'popular',
      title: 'الأكثر شعبية',
      icon: <TrendingUp className="w-6 h-6 text-red-500" />,
      games: popularGames,
      emptyMessage: 'لا توجد ألعاب شعبية حالياً',
      gradient: 'from-red-50 to-pink-50'
    },
    {
      id: 'gift-cards',
      title: 'القسائم والبطاقات',
      icon: <Gift className="w-6 h-6 text-green-500" />,
      games: giftCardGames,
      emptyMessage: 'لا توجد قسائم وبطاقات حالياً',
      gradient: 'from-green-50 to-emerald-50'
    },
    {
      id: 'direct-topup',
      title: 'الشحن المباشر',
      icon: <Zap className="w-6 h-6 text-blue-500" />,
      games: directTopupGames,
      emptyMessage: 'لا توجد ألعاب شحن مباشر حالياً',
      gradient: 'from-blue-50 to-cyan-50'
    }
  ];

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-l from-blue-600 to-purple-700 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="lg:w-1/2 text-center lg:text-right mb-8 lg:mb-0">
              <div className="flex items-center justify-center lg:justify-end mb-4">
                <Sparkles className="w-8 h-8 ml-2" />
                <h1 className="text-4xl lg:text-5xl font-bold">
                  GameLoad
                </h1>
              </div>
              <p className="text-xl lg:text-2xl mb-6 text-blue-100">
                اشحن رصيد ألعابك المفضلة بسهولة وأمان
              </p>
              <p className="text-lg text-blue-200 mb-8 leading-relaxed">
                منصة GameLoad توفر لك أسهل طريقة لشراء و شحن رصيد الألعاب والبطاقات الرقمية 
                بأفضل الأسعار وتوصيل فوري
              </p>
              
              {/* Stats */}
              <div className="flex justify-center lg:justify-start space-x-8 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">500+</div>
                  <div className="text-blue-200">لعبة</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">50K+</div>
                  <div className="text-blue-200">عميل راضي</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-blue-200">دعم فوري</div>
                </div>
              </div>
            </div>
            
            <div className="lg:w-1/2 flex justify-center">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-md w-full">
                <h3 className="text-xl font-semibold mb-4 text-center">مميزات GameLoad</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Shield className="w-5 h-5 ml-2 text-green-400" />
                    <span>آمن 100% وموثوق</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 ml-2 text-blue-400" />
                    <span>توصيل فوري خلال دقائق</span>
                  </div>
                  <div className="flex items-center">
                    <Zap className="w-5 h-5 ml-2 text-yellow-400" />
                    <span>أسعار تنافسية وعروض حصرية</span>
                  </div>
                  <div className="flex items-center">
                    <Medal className="w-5 h-5 ml-2 text-purple-400" />
                    <span>دعم فني متاح 24/7</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-8 bg-white shadow-sm">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <div className="relative flex items-center">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="ابحث عن لعبتك المفضلة (فري فاير، ببجي، روبلكس...)"
                  className="w-full pr-4 pl-12 py-4 text-lg border border-gray-300 rounded-2xl focus:ring-3 focus:ring-blue-500 focus:border-transparent text-right placeholder-gray-500"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() => searchQuery.length >= 2 && setShowSearchResults(true)}
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute left-12 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              {/* Search Results Dropdown */}
              {showSearchResults && (
                <SearchResults 
                  results={searchResults}
                  loading={searchLoading}
                  onClose={() => setShowSearchResults(false)}
                  searchQuery={searchQuery}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Featured Games - Full width banner style */}
        {featuredGames.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center">
                {sections[0].icon}
                <h2 className="text-3xl font-bold text-gray-900 mr-3">
                  {sections[0].title}
                </h2>
              </div>
              <Link 
                to="/games?type=featured"
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
              >
                عرض الكل
                <ArrowLeft className="w-4 h-4 mr-1" />
              </Link>
            </div>
            
            <div className="bg-gradient-to-l from-yellow-50 to-orange-50 rounded-3xl p-8">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                {featuredGames.map((game, index) => (
                  <div key={game.game_id} className="relative">
                    {index < 3 && (
                      <div className="absolute -top-2 -right-2 z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                          index === 0 ? 'bg-yellow-500' : 
                          index === 1 ? 'bg-gray-400' : 'bg-orange-500'
                        }`}>
                          {index + 1}
                        </div>
                      </div>
                    )}
                    <GameCard game={game} featured={true} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Other Sections */}
        {sections.slice(1).map((section) => (
          section.games.length > 0 && (
            <section key={section.id} className="mb-16">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center">
                  {section.icon}
                  <h2 className="text-2xl font-bold text-gray-900 mr-3">
                    {section.title}
                  </h2>
                </div>
                <Link 
                  to={`/games?type=${section.id}`}
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
                >
                  عرض الكل
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Link>
              </div>
              
              <div className={`bg-gradient-to-l ${section.gradient} rounded-2xl p-6`}>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {section.games.map(game => (
                    <GameCard key={game.game_id} game={game} />
                  ))}
                </div>
                
                {section.games.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 text-lg">{section.emptyMessage}</p>
                  </div>
                )}
              </div>
            </section>
          )
        ))}

        {/* All Games Link */}
        <section className="text-center py-8">
          <Link 
            to="/games"
            className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-2xl text-white bg-gradient-to-l from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Sparkles className="w-6 h-6 ml-2" />
            استعرض جميع الألعاب
          </Link>
        </section>

        {/* Trust Indicators */}
        <section className="bg-white rounded-2xl shadow-sm p-8 mt-12">
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
            لماذا تختار GameLoad؟
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Shield className="w-12 h-12 text-green-500" />,
                title: 'آمن ومضمون',
                description: 'معاملات آمنة 100% مع ضمان استرجاع الأموال'
              },
              {
                icon: <Zap className="w-12 h-12 text-blue-500" />,
                title: 'توصيل فوري',
                description: 'استلام منتجك خلال دقائق بعد التأكيد'
              },
              {
                icon: <Medal className="w-12 h-12 text-yellow-500" />,
                title: 'أسعار تنافسية',
                description: 'أفضل الأسعار مع عروض وعروض ترويجية حصرية'
              },
              {
                icon: <Clock className="w-12 h-12 text-purple-500" />,
                title: 'دعم فني 24/7',
                description: 'فريق دعم متاح على مدار الساعة لمساعدتك'
              }
            ].map((feature, index) => (
              <div key={index} className="text-center p-6">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h4 className="font-semibold text-gray-900 text-lg mb-2">
                  {feature.title}
                </h4>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;