// components/image-slider.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import Image from 'next/image';
import { getHeaderSliders } from '@/app/actions/headerSliders/headerSliders';

type HeaderSlider = {
  id: number;
  title: string;
  subtitle: string | null;
  image: string;
  buttonText: string | null;
  buttonLink: string | null;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

const ImageSlider = () => {
  const [slides, setSlides] = useState<HeaderSlider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSlides();
  }, []);

  const loadSlides = async () => {
    try {
      setLoading(true);
      const result = await getHeaderSliders();
      
      if (result.success && result.data) {
        // Filtrar solo los sliders activos y ordenarlos
        const activeSlides = result.data
          .filter(slider => slider.active)
          .sort((a, b) => a.order - b.order);
        
        setSlides(activeSlides);
      } else {
        setError(result.error || 'Error al cargar los sliders');
      }
    } catch (err) {
      console.error('Error loading slides:', err);
      setError('Error al cargar las imágenes del slider');
    } finally {
      setLoading(false);
    }
  };

  // Flechas personalizadas
  const PrevArrow = ({ onClick }: { onClick?: () => void }) => (
    <button
      onClick={onClick}
      className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white/80 p-1 md:p-2 rounded-full shadow-md hover:opacity-80 transition"
      aria-label="Imagen anterior"
    >
      <ChevronLeft className="w-5 h-5 text-blue-600" />
    </button>
  );

  const NextArrow = ({ onClick }: { onClick?: () => void }) => (
    <button
      onClick={onClick}
      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white/80 p-1 md:p-2 rounded-full shadow-md hover:opacity-80 transition"
      aria-label="Siguiente imagen"
    >
      <ChevronRight className="w-5 h-5 text-blue-600" />
    </button>
  );

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: 1,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  // Estados de carga y error
  if (loading) {
    return (
      <div className="w-full h-28 sm:h-80 md:h-90 lg:h-[260px] bg-gray-200 animate-pulse flex items-center justify-center">
        <div className="text-gray-500">Cargando slider...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-28 sm:h-80 md:h-90 lg:h-[260px] bg-gray-200 flex items-center justify-center">
        <div className="text-red-500 text-center">
          <p>Error al cargar el slider</p>
          <button 
            onClick={loadSlides}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="w-full h-28 sm:h-80 md:h-90 lg:h-[260px] bg-gray-200 flex items-center justify-center">
        <div className="text-gray-500 text-center">
          <p>No hay sliders activos</p>
          <p className="text-sm">Configura los sliders desde el panel de administración</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <Slider {...settings}>
        {slides.map((slide) => (
          <div key={slide.id} className="relative group">
            <div className="relative h-28 sm:h-80 md:h-90 lg:h-[260px]">
              <img
                src={slide.image}
                alt={slide.title}
                className="object-cover md:object-cover w-full h-full"
                loading={slide.order === 1 ? "eager" : "lazy"}
              />
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default ImageSlider;