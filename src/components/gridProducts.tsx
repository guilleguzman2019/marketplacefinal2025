'use client';

import React from 'react';
import Image from 'next/image';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

type Item = {
  name: string;
  img: string;
};

type Category = {
  title: string;
  items: Item[];
  link?: string;
};

const categories: Category[] = [
  {
    title: 'Mejora tu PC aquí',
    items: [
      { name: 'Portátiles', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Laptop._SY116_CB549022351_.jpg' },
      { name: 'Equipo de PC', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_PC._SY116_CB549022351_.jpg' },
      { name: 'Discos duros', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Hard_Drives._SY116_CB549022351_.jpg' },
      { name: 'Monitores', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Monitors._SY116_CB549022351_.jpg' },
    ],
    link: '#',
  },
  {
    title: 'Mejora tu rutina de belleza',
    items: [
      { name: 'Maquillaje', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Make-up._SY116_CB558654384_.jpg' },
      { name: 'Brochas', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Brushes._SY116_CB558654384_.jpg' },
      { name: 'Esponjas', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Sponges._SY116_CB558654384_.jpg' },
      { name: 'Espejos', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Mirrors._SY116_CB558654384_.jpg' },
    ],
    link: '#',
  },
  {
    title: 'Categoría adicional 1',
    items: [
      { name: 'Producto 1', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Playground_sets._SY116_CB558654384_.jpg' },
      { name: 'Producto 2', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_STEM_toys_or_learning_toys._SY116_CB558654384_.jpg' },
      { name: 'Producto 3', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Action_figure._SY116_CB558654384_.jpg' },
      { name: 'Producto 4', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2024/DskBTFQuadCards/Fuji_BTF_Quad_Cards_1x_Pretend_Play_Toys._SY116_CB558654384_.jpg' },
    ],
    link: '#',
  },
  {
    title: 'Categoría adicional 2',
    items: [
      { name: 'Producto A', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Clothing._SY116_CB549022351_.jpg' },
      { name: 'Producto B', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Trackers._SY116_CB549022351_.jpg' },
      { name: 'Producto C', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Equipment._SY116_CB549022351_.jpg' },
      { name: 'Producto D', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Deals_Fitness._SY116_CB549022351_.jpg' },
    ],
    link: '#',
  },
  {
    title: 'Categoría adicional 3',
    items: [
      { name: 'Producto A', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Clothing._SY116_CB549022351_.jpg' },
      { name: 'Producto B', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Trackers._SY116_CB549022351_.jpg' },
      { name: 'Producto C', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Equipment._SY116_CB549022351_.jpg' },
      { name: 'Producto D', img: 'https://images-na.ssl-images-amazon.com/images/G/01/AmazonExports/Events/2025/Q1DefectReduction/Fuji_Defect_Reduction_1x_Deals_Fitness._SY116_CB549022351_.jpg' },
    ],
    link: '#',
  },
];

// Componente personalizado para flecha anterior
const SamplePrevArrow = (props: any) => {
  const { className, style, onClick } = props;
  return (
    <div
      className={`${className} custom-prev-arrow`}
      style={{ 
        ...style, 
        display: 'block', 
        left: '-20px',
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

// Componente personalizado para flecha siguiente
const SampleNextArrow = (props: any) => {
  const { className, style, onClick } = props;
  return (
    <div
      className={`${className} custom-next-arrow`}
      style={{ 
        ...style, 
        display: 'block', 
        right: '-20px',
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

const CategoriesGrid = () => {
  // Configuración del slider
  const sliderSettings = {
    dots: false,
    infinite: false,
    speed: 300,
    slidesToShow: 4,
    slidesToScroll: 4,
    initialSlide: 0,
    responsive: [
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 4,
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          arrows: true
        }
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          arrows: true
        }
      }
    ],
    prevArrow: <SamplePrevArrow />,
    nextArrow: <SampleNextArrow />,
  };

  return (
    <div className="max-w-7xl mx-auto px-8 py-8"> {/* Aumenté el padding lateral */}
      <div className="relative">
        <Slider {...sliderSettings}>
          {categories.map((cat, idx) => (
            <div key={idx} className="px-2 focus:outline-none">
              <div className="bg-white rounded-lg transition-all duration-300 flex flex-col h-full mx-1 border border-gray-200">
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg mb-4 text-gray-900">{cat.title}</h3>
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    {cat.items.map((item, i) => (
                      <div
                        key={i}
                        className="flex flex-col items-center text-center group"
                      >
                        <div className="w-full h-20 relative mb-2 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src={item.img}
                            alt={item.name}
                            className="object-contain rounded w-full h-full"
                          />
                        </div>
                        <span className="text-xs text-gray-700 leading-tight group-hover:text-blue-600 transition-colors">
                          {item.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  {cat.link && (
                    <a
                      href={cat.link}
                      className="text-blue-600 mt-4 inline-block text-sm hover:underline hover:text-blue-700 font-medium"
                    >
                      Ver más
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default CategoriesGrid;