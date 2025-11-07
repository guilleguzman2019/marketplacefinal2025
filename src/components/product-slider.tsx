// components/product-slider.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { getHomeSection } from '@/app/actions/homeSection/homeSection';

type Product = {
  id: number;
  title: string;
  image: string;
  priceCents: number;
  currency: string;
  slug: string;
  store: {
    slug: string;
    name: string;
  };
  category?: {
    name: string;
    slug: string;
  };
};

type HomeSectionProps = {
  section: {
    id: number;
    type: "PRODUCT_SLIDER" | "PROMOTION_GRID";
    title: string;
    subtitle: string | null;
    productType: "BEST_SELLERS" | "ON_SALE" | "FEATURED" | "CATEGORY" | null;
    category?: {
      id: number;
      name: string;
      slug: string;
    } | null;
  };
};

const ProductSlider = ({ section }: HomeSectionProps) => {
  const [productos, setProductos] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const result = await getHomeSection(section.id);

        console.log(result.data);
        
        if (result.success && result.data) {
          setProductos(result.data.category.products);
        } else {
          setError(result.error || "Error al cargar los productos");
        }
      } catch (err) {
        setError("Error al cargar los productos");
        console.error("Error loading products:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [section.id]);

  const handleProductClick = (product: Product) => {
    const productUrl = `/products/${product.slug}`;
    window.open(productUrl, '_blank', 'noopener,noreferrer');
  };

  const formatPrice = (priceCents: number, currency: string) => {
    const price = priceCents / 100;
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const SamplePrevArrow = (props: any) => {
    const { className, style, onClick } = props;
    return (
      <div
        className={`${className} custom-prev-arrow`}
        style={{ 
          ...style, 
          display: 'block', 
          left: '-25px',
          zIndex: 1,
          width: '30px',
          height: '30px'
        }}
        onClick={onClick}
      >
        <div className="w-full h-full flex items-center justify-center bg-white rounded-full shadow-md hover:shadow-lg border border-gray-200">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </div>
      </div>
    );
  };

  const SampleNextArrow = (props: any) => {
    const { className, style, onClick } = props;
    return (
      <div
        className={`${className} custom-next-arrow`}
        style={{ 
          ...style, 
          display: 'block', 
          right: '-25px',
          zIndex: 1,
          width: '30px',
          height: '30px'
        }}
        onClick={onClick}
      >
        <div className="w-full h-full flex items-center justify-center bg-white rounded-full shadow-md hover:shadow-lg border border-gray-200">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    );
  };

  const sliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 7,
    initialSlide: 0,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 7,

        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
        }
      }
    ],
    prevArrow: <SamplePrevArrow />,
    nextArrow: <SampleNextArrow />,
  };

  const getFullImageUrl = (imagePath: string) => {
    if (!imagePath) return "/default-product.png";
    
    let cleanPath = imagePath.replace(/"/g, '');
    
    if (cleanPath.startsWith('http')) {
      return cleanPath;
    }
    
    cleanPath = cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath;
    
    return `http://localhost:3000/${cleanPath}`;
  };

  if (loading) {
    return (
      <section className="bg-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-base md:text-lg font-bold text-gray-900 text-start mb-5 px-7">
            {section.title}
          </h2>
          <div className="flex justify-center items-center h-40">
            <p>Cargando productos...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-base md:text-lg font-bold text-gray-900 text-start mb-5 px-7">
            {section.title}
          </h2>
          <div className="flex justify-center items-center h-40 text-red-500">
            <p>{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (productos.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-3 sm:px-6 lg:px-8">
      <div className="">
        <div className="px-2 mb-3">
          <h2 className="text-md md:text-lg font-bold text-gray-900 text-start">
            Lista de productos de {section.category?.name}
          </h2>
        </div>

        <div className="">
          <Slider {...sliderSettings}>
            {productos.map((producto) => (
              <div key={producto.id} className="px-2">
                <div
                  className="bg-white rounded border border-gray-300 shadow-lg hover:shadow-md transition-all duration-300 overflow-hidden group cursor-pointer transform hover:-translate-y-1"
                  onClick={() => handleProductClick(producto)}
                >
                  <div className="aspect-square group-hover:opacity-90 transition-opacity">
                    <img
                      src={getFullImageUrl(producto.image)}
                      alt={producto.title}
                      className="w-full h-full object-contain p-2"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = "http://localhost:3000/default-product.png";
                      }}
                    />
                  </div>

                  <div className="px-3 py-1">
                    <h3 className="text-xs font-medium text-gray-900 line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors overflow-hidden">
                      
                    </h3>
                    
                    <p className="text-xs text-gray-500 mb-1">
                      {producto.store.name}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-900">
                        {formatPrice(producto.priceCents, producto.currency)}
                      </span>
                    </div>

                    {producto.category && (
                      <p className="text-xs text-gray-400 mt-1">
                        {producto.category.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
};

export default ProductSlider;