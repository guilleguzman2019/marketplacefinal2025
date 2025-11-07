'use client';

import React from 'react';

interface AmazonFooterProps {
  siteConfig?: {
    primaryColor?: string;
    secondaryColor?: string;
  };
}

const AmazonFooter = ({ siteConfig }: AmazonFooterProps) => {
  const primaryColor = siteConfig?.primaryColor || '#000000';
  const secondaryColor = siteConfig?.secondaryColor || '#374151'; // gray-700

  return (
    <div className="text-white">
      {/* Back to top */}
      <div 
        className="py-3"
        style={{ backgroundColor: secondaryColor }}
      >
        <div className="max-w-7xl mx-auto px-4">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-sm text-center w-full hover:underline"
          >
            Volver al inicio
          </button>
        </div>
      </div>
      
      {/* Copyright and additional links */}
      <div 
        className="py-6"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300">
            <div className="text-center md:text-left">
              <a href="#" className="hover:text-white hover:underline mx-2">Condiciones de Uso</a>
              <a href="#" className="hover:text-white hover:underline mx-2">Aviso de Privacidad</a>
            </div>
            <div className="text-center">
              © 1996-2024 MercadoAhora, Inc. o sus afiliados
            </div>
            <div className="text-center md:text-right">
              <a href="#" className="hover:text-white hover:underline mx-2">Cookies</a>
              <a href="#" className="hover:text-white hover:underline mx-2">Publicidad basada en intereses</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmazonFooter;