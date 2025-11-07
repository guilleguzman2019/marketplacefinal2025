// components/home-sections-container.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { getHomeSections } from '@/app/actions/homeSection/homeSection';
import ProductSlider from './product-slider';
import PromotionGrid from './promotion-grid';

type HomeSection = {
  id: number;
  type: "PRODUCT_SLIDER" | "PROMOTION_GRID";
  title: string;
  subtitle: string | null;
  order: number;
  active: boolean;
  productType: "BEST_SELLERS" | "ON_SALE" | "FEATURED" | "CATEGORY" | null;
  category?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  config: any;
};

const HomeSectionsContainer = () => {
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSections = async () => {
      try {
        const result = await getHomeSections();
        
        if (result.success && result.data) {
          // Filtrar solo secciones activas y ordenar por el campo 'order'
          const activeSections = result.data
            .filter(section => section.active)
            .sort((a, b) => a.order - b.order);
          
          setSections(activeSections);
        }
      } catch (error) {
        console.error("Error loading home sections:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSections();
  }, []);

  if (loading) {
    return (
      <div className="space-y-3 pb-9">
        {[1, 2, 3].map((i) => (
          <section key={i} className="bg-white py-3 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-5 animate-pulse"></div>
              <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-7 gap-4">
                {[1, 2, 3, 4, 5, 6, 7].map((j) => (
                  <div key={j} className="bg-gray-200 rounded aspect-square animate-pulse"></div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    );
  }

  if (sections.length === 0) {
    return null; // No mostrar nada si no hay secciones activas
  }

  return (
    <div className="space-y-12 pb-9 max-w-7xl mx-auto pt-5">
      {sections.map((section) => {
        // Renderizar según el tipo de sección
        if (section.type === "PRODUCT_SLIDER") {
          return (
            <ProductSlider
              key={section.id}
              section={section}
            />
          );
        } else if (section.type === "PROMOTION_GRID") {
          return (
            <PromotionGrid
              key={section.id}
              section={section}
            />
          );
        }
        
        return null; // Por si hay algún tipo no reconocido
      })}
    </div>
  );
};

export default HomeSectionsContainer;