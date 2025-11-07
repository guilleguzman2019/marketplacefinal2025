// actions/home-sections-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { SectionType, ProductSectionType } from "@prisma/client";
import { uploadImage, deleteImage } from "@/app/actions/image/image";

export type HomeSectionFormData = {
  type: SectionType;
  title: string;
  subtitle?: string;
  order: number;
  active: boolean;
  productType?: ProductSectionType;
  categoryId?: number;
  // Para PROMOTION_GRID
  promotionImages?: string[]; // Array de base64 strings o URLs
  promotionLinks?: string[];  // Array de URLs de destino
};

type Category = {
  id: number;
  name: string;
  slug: string;
};

// Obtener todas las home sections
export async function getHomeSections() {
  try {
    const sections = await prisma.homeSection.findMany({
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      },
      orderBy: { order: 'asc' }
    });
    return { success: true, data: sections };
  } catch (error) {
    console.error("Error fetching home sections:", error);
    return { 
      success: false, 
      error: "Error al obtener las secciones" 
    };
  }
}

// Obtener una home section por ID
export async function getHomeSection(id: number) {
  try {
    const section = await prisma.homeSection.findUnique({
      where: { id },
      include: {
        category: {
          include: {
            products: {
              where: { isActive: true },
              include: {
                store: {
                  select: {
                    name: true,
                    slug: true
                  }
                },
                category: {
                  select: {
                    name: true,
                    slug: true
                  }
                }
              },
              take: 8,
              orderBy: { createdAt: 'desc' }
            }
          }
        }
      }
    });

    if (!section) {
      return { 
        success: false, 
        error: "Sección no encontrada" 
      };
    }

    return { success: true, data: section };
  } catch (error) {
    console.error("Error fetching home section with products:", error);
    return { 
      success: false, 
      error: "Error al obtener la sección con productos" 
    };
  }
}

// Obtener categorías para los selects
export async function getCategories(): Promise<{ success: boolean; data?: Category[]; error?: string }> {
  try {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true
      },
      orderBy: { name: 'asc' }
    });
    return { success: true, data: categories };
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { 
      success: false, 
      error: "Error al obtener las categorías" 
    };
  }
}

// Crear nueva home section
export async function createHomeSection(formData: HomeSectionFormData) {
  try {
    const { type, title, subtitle, order, active, productType, categoryId, promotionImages, promotionLinks } = formData;

    // Validaciones
    if (!title.trim()) {
      return { 
        success: false, 
        error: "El título es requerido" 
      };
    }

    if (order < 1) {
      return { 
        success: false, 
        error: "El orden debe ser mayor a 0" 
      };
    }

    // Verificar conflicto de orden
    const existingOrder = await prisma.homeSection.findFirst({
      where: { order }
    });

    if (existingOrder) {
      return { 
        success: false, 
        error: "Ya existe una sección con este orden" 
      };
    }

    // Validaciones específicas por tipo
    if (type === "PRODUCT_SLIDER") {
      if (!productType) {
        return { 
          success: false, 
          error: "El tipo de producto es requerido para sliders" 
        };
      }
      if (productType === "CATEGORY" && !categoryId) {
        return { 
          success: false, 
          error: "La categoría es requerida para secciones de categoría" 
        };
      }
    }

    if (type === "PROMOTION_GRID") {
      if (!promotionImages || promotionImages.length === 0) {
        return { 
          success: false, 
          error: "Se requieren imágenes para el grid de promociones" 
        };
      }
    }

    // Procesar imágenes para PROMOTION_GRID
    let config = {};
    if (type === "PROMOTION_GRID" && promotionImages) {
      const uploadedImages: string[] = [];
      
      // Subir cada imagen
      for (const imageData of promotionImages) {
        if (imageData.startsWith('data:image')) {
          // Es base64, subir la imagen
          try {
            const imageUrl = await uploadImage(imageData);
            uploadedImages.push(imageUrl);
          } catch (uploadError) {
            console.error("Error uploading promotion image:", uploadError);
            return { 
              success: false, 
              error: "Error al subir una de las imágenes" 
            };
          }
        } else {
          // Ya es una URL, usar directamente
          uploadedImages.push(imageData);
        }
      }

      config = {
        images: uploadedImages,
        links: promotionLinks || Array(promotionImages.length).fill("")
      };
    }

    const section = await prisma.homeSection.create({
      data: {
        type,
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        order,
        active,
        productType: type === "PRODUCT_SLIDER" ? productType : null,
        categoryId: type === "PRODUCT_SLIDER" && productType === "CATEGORY" ? categoryId : null,
        config: Object.keys(config).length > 0 ? config : null
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    return { 
      success: true, 
      data: section,
      message: "Sección creada correctamente"
    };
  } catch (error) {
    console.error("Error creating home section:", error);
    return { 
      success: false, 
      error: "Error al crear la sección" 
    };
  }
}

// Actualizar home section existente
export async function updateHomeSection(id: number, formData: HomeSectionFormData) {
  try {
    const { type, title, subtitle, order, active, productType, categoryId, promotionImages, promotionLinks } = formData;

    // Verificar que la sección existe
    const existingSection = await prisma.homeSection.findUnique({
      where: { id }
    });

    if (!existingSection) {
      return { 
        success: false, 
        error: "Sección no encontrada" 
      };
    }

    // Validaciones
    if (!title.trim()) {
      return { 
        success: false, 
        error: "El título es requerido" 
      };
    }

    if (order < 1) {
      return { 
        success: false, 
        error: "El orden debe ser mayor a 0" 
      };
    }

    // Verificar conflicto de orden (solo si cambió el orden)
    if (order !== existingSection.order) {
      const orderConflict = await prisma.homeSection.findFirst({
        where: { 
          order,
          id: { not: id }
        }
      });

      if (orderConflict) {
        return { 
          success: false, 
          error: "Ya existe otra sección con este orden" 
        };
      }
    }

    // Validaciones específicas por tipo
    if (type === "PRODUCT_SLIDER") {
      if (!productType) {
        return { 
          success: false, 
          error: "El tipo de producto es requerido para sliders" 
        };
      }
      if (productType === "CATEGORY" && !categoryId) {
        return { 
          success: false, 
          error: "La categoría es requerida para secciones de categoría" 
        };
      }
    }

    if (type === "PROMOTION_GRID") {
      if (!promotionImages || promotionImages.length === 0) {
        return { 
          success: false, 
          error: "Se requieren imágenes para el grid de promociones" 
        };
      }
    }

    // Procesar imágenes para PROMOTION_GRID
    let config = existingSection.config as any || {};
    
    if (type === "PROMOTION_GRID" && promotionImages) {
      // Eliminar imágenes antiguas si existen
      if (existingSection.config && (existingSection.config as any).images) {
        const oldImages = (existingSection.config as any).images as string[];
        for (const oldImage of oldImages) {
          if (oldImage.startsWith('/uploads/') && !promotionImages.includes(oldImage)) {
            try {
              await deleteImage(oldImage);
            } catch (deleteError) {
              console.error("Error deleting old image:", deleteError);
            }
          }
        }
      }

      const uploadedImages: string[] = [];
      
      // Subir nuevas imágenes (solo las que son base64)
      for (const imageData of promotionImages) {
        if (imageData.startsWith('data:image')) {
          try {
            const imageUrl = await uploadImage(imageData);
            uploadedImages.push(imageUrl);
          } catch (uploadError) {
            console.error("Error uploading promotion image:", uploadError);
            return { 
              success: false, 
              error: "Error al subir una de las imágenes" 
            };
          }
        } else {
          // Ya es una URL, usar directamente
          uploadedImages.push(imageData);
        }
      }

      config = {
        images: uploadedImages,
        links: promotionLinks || Array(promotionImages.length).fill("")
      };
    } else if (type === "PRODUCT_SLIDER") {
      // Limpiar config si cambió de PROMOTION_GRID a PRODUCT_SLIDER
      config = {};
    }

    const updatedSection = await prisma.homeSection.update({
      where: { id },
      data: {
        type,
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        order,
        active,
        productType: type === "PRODUCT_SLIDER" ? productType : null,
        categoryId: type === "PRODUCT_SLIDER" && productType === "CATEGORY" ? categoryId : null,
        config: Object.keys(config).length > 0 ? config : null,
        updatedAt: new Date()
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    return { 
      success: true, 
      data: updatedSection,
      message: "Sección actualizada correctamente"
    };
  } catch (error) {
    console.error("Error updating home section:", error);
    return { 
      success: false, 
      error: "Error al actualizar la sección" 
    };
  }
}

// Eliminar home section
export async function deleteHomeSection(id: number) {
  try {
    // Verificar que la sección existe
    const existingSection = await prisma.homeSection.findUnique({
      where: { id }
    });

    if (!existingSection) {
      return { 
        success: false, 
        error: "Sección no encontrada" 
      };
    }

    // Eliminar imágenes si es PROMOTION_GRID
    if (existingSection.type === "PROMOTION_GRID" && existingSection.config) {
      const images = (existingSection.config as any).images as string[];
      if (images) {
        for (const image of images) {
          if (image.startsWith('/uploads/')) {
            try {
              await deleteImage(image);
            } catch (deleteError) {
              console.error("Error deleting image:", deleteError);
            }
          }
        }
      }
    }

    await prisma.homeSection.delete({
      where: { id }
    });

    return { 
      success: true, 
      message: "Sección eliminada correctamente" 
    };
  } catch (error) {
    console.error("Error deleting home section:", error);
    return { 
      success: false, 
      error: "Error al eliminar la sección" 
    };
  }
}