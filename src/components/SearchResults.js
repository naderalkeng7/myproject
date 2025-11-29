// src/components/SearchResults.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Gamepad2 } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

const SearchResults = ({ results, loading, onClose, searchQuery }) => {
  if (loading) {
    return (
      <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl mt-2 z-50 max-h-96 overflow-hidden">
        <div className="p-4">
          <LoadingSpinner size="small" />
        </div>
      </div>
    );
  }

  return (
    <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl mt-2 z-50 max-h-96 overflow-y-auto">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-600">
            <Search className="w-4 h-4 ml-2" />
            <span>نتائج البحث عن "{searchQuery}"</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {results.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {results.map(game => (
            <Link
              key={game.game_id}
              to={`/game/${game.slug}`}
              className="flex items-center p-4 hover:bg-gray-50 transition-colors duration-150"
              onClick={onClose}
            >
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center ml-4 flex-shrink-0">
                {game.icon_url ? (
                  <img 
                    src={game.icon_url} 
                    alt={game.title_ar}
                    className="w-10 h-10 object-contain"
                  />
                ) : (
                  <Gamepad2 className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <div className="flex-grow text-right">
                <h4 className="font-medium text-gray-900">{game.title_ar}</h4>
                <p className="text-sm text-gray-500 mt-1">
                  {game.product_type === 'DIRECT_TOPUP' && 'شحن مباشر'}
                  {game.product_type === 'DIGITAL_CARD' && 'بطاقة رقمية'}
                  {game.product_type === 'PLATFORM_CARD' && 'بطاقة منصة'}
                </p>
              </div>
              {game.is_featured && (
                <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full ml-2 flex-shrink-0">
                  مميز
                </div>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center text-gray-500">
          <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>لم نعثر على أي ألعاب تطابق بحثك</p>
          <p className="text-sm mt-2">جرب استخدام كلمات بحث مختلفة</p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;