// src/components/GameCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Zap, Gift, Crown } from 'lucide-react';

const GameCard = ({ game, featured = false }) => {
  const getProductTypeIcon = (type) => {
    switch (type) {
      case 'DIRECT_TOPUP':
        return <Zap className="w-4 h-4 text-blue-500" />;
      case 'DIGITAL_CARD':
      case 'PLATFORM_CARD':
        return <Gift className="w-4 h-4 text-green-500" />;
      default:
        return <Zap className="w-4 h-4 text-gray-500" />;
    }
  };

  const getProductTypeText = (type) => {
    switch (type) {
      case 'DIRECT_TOPUP':
        return 'شحن مباشر';
      case 'DIGITAL_CARD':
        return 'بطاقة رقمية';
      case 'PLATFORM_CARD':
        return 'بطاقة منصة';
      default:
        return '';
    }
  };

  return (
    <Link 
      to={`/game/${game.slug}`}
      className={`block bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all duration-300 group ${
        featured ? 'hover:scale-105' : 'hover:scale-102'
      }`}
    >
      <div className="relative">
        {/* Game Icon */}
        <div className={`mx-auto mb-3 bg-gray-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200 ${
          featured ? 'w-20 h-20' : 'w-16 h-16'
        }`}>
          {game.icon_url ? (
            <img 
              src={game.icon_url} 
              alt={game.title_ar}
              className={featured ? 'w-16 h-16 object-contain' : 'w-12 h-12 object-contain'}
            />
          ) : (
            <div className={`bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold ${
              featured ? 'w-16 h-16 text-xl' : 'w-12 h-12 text-lg'
            }`}>
              {game.title_ar.charAt(0)}
            </div>
          )}
        </div>

        {/* Featured Badge */}
        {game.is_featured && (
          <div className="absolute -top-1 -right-1">
            <div className="bg-yellow-500 text-white rounded-full p-1">
              <Crown className="w-3 h-3" />
            </div>
          </div>
        )}

        {/* Product Type Badge */}
        <div className="absolute -top-1 -left-1">
          <div className="bg-gray-100 text-gray-600 rounded-full p-1 text-xs">
            {getProductTypeIcon(game.product_type)}
          </div>
        </div>
      </div>

      {/* Game Info */}
      <div className="text-center">
        <h3 className={`font-semibold text-gray-900 line-clamp-2 ${
          featured ? 'text-base' : 'text-sm'
        }`}>
          {game.title_ar}
        </h3>
        
        <div className="flex items-center justify-center mt-2 space-x-2 space-x-reverse">
          {getProductTypeIcon(game.product_type)}
          <span className="text-xs text-gray-500">
            {getProductTypeText(game.product_type)}
          </span>
        </div>

        {game.package_count > 0 && (
          <p className="text-xs text-gray-400 mt-1">
            {game.package_count} باقة متاحة
          </p>
        )}

        {featured && game.is_featured && (
          <div className="flex items-center justify-center mt-2">
            <Star className="w-4 h-4 text-yellow-400 ml-1" />
            <span className="text-xs text-yellow-600 font-medium">مميز</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default GameCard;