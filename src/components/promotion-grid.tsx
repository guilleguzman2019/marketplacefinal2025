// components/promotion-grid.tsx
'use client';

import React from 'react';

type PromotionGridProps = {
  section: {
    id: number;
    title: string;
    subtitle: string | null;
    config: any;
  };
};

const PromotionGrid = ({ section }: PromotionGridProps) => {
  const { images = [], links = [] } = section.config || {};

  const getFullImageUrl = (imagePath: string) => {
    if (!imagePath) return "/default-promo.png";
    
    let cleanPath = imagePath.replace(/"/g, '');
    
    if (cleanPath.startsWith('http')) {
      return cleanPath;
    }
    
    cleanPath = cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath;
    
    return `http://localhost:3000/${cleanPath}`;
  };

  const handlePromotionClick = (link: string, index: number) => {
    if (link && link.trim() !== '') {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-3 sm:px-6 lg:px-8">
      <div className="">

        <div className={`grid gap-4 ${
          images.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' :
          images.length === 2 ? 'grid-cols-1 md:grid-cols-2' :
          images.length === 3 ? 'grid-cols-1 md:grid-cols-3' :
          'grid-cols-2 md:grid-cols-4'
        }`}>
          {images.map((image: string, index: number) => (
            <div
              key={index}
              className={`relative overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${
                links[index] ? 'hover:scale-105' : ''
              }`}
              onClick={() => handlePromotionClick(links[index], index)}
            >
              <img
                src={getFullImageUrl(image)}
                alt={`Promoción ${index + 1}`}
                className="w-full h-auto object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = "http://localhost:3000/default-promo.png";
                }}
              />
              
              {links[index] && (
                <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center">
                  <span className="bg-white bg-opacity-90 px-3 py-1 rounded-full text-xs font-medium opacity-0 hover:opacity-100 transition-opacity duration-300">
                    Ver oferta
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromotionGrid;