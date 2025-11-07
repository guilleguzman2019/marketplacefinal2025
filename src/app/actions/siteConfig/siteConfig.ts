// actions/site-config-actions.ts
"use server";

import { prisma } from "@/lib/prisma";

export type SiteConfigFormData = {
  key: string;
  value: any;
  description?: string | null;
  category: string;
};

// Obtener todas las configuraciones
export async function getSiteConfigs() {
  try {
    const configs = await prisma.siteConfig.findMany({
      orderBy: { category: 'asc' }
    });
    return { success: true, data: configs };
  } catch (error) {
    console.error("Error fetching site configs:", error);
    return { 
      success: false, 
      error: "Error al obtener las configuraciones" 
    };
  }
}

// Obtener configuración por clave
export async function getSiteConfig(key: string) {
  try {
    const config = await prisma.siteConfig.findUnique({
      where: { key }
    });

    if (!config) {
      return { 
        success: false, 
        error: "Configuración no encontrada" 
      };
    }

    return { success: true, data: config };
  } catch (error) {
    console.error("Error fetching site config:", error);
    return { 
      success: false, 
      error: "Error al obtener la configuración" 
    };
  }
}

// Obtener configuraciones por categoría
export async function getSiteConfigsByCategory(category: string) {
  try {
    const configs = await prisma.siteConfig.findMany({
      where: { category },
      orderBy: { key: 'asc' }
    });
    return { success: true, data: configs };
  } catch (error) {
    console.error("Error fetching site configs by category:", error);
    return { 
      success: false, 
      error: "Error al obtener las configuraciones" 
    };
  }
}

// Crear nueva configuración
export async function createSiteConfig(formData: SiteConfigFormData) {
  try {
    const { key, value, description, category } = formData;

    // Validaciones
    if (!key.trim()) {
      return { 
        success: false, 
        error: "La clave es requerida" 
      };
    }

    if (!category.trim()) {
      return { 
        success: false, 
        error: "La categoría es requerida" 
      };
    }

    // Verificar si ya existe una configuración con la misma clave
    const existingConfig = await prisma.siteConfig.findUnique({
      where: { key }
    });

    if (existingConfig) {
      return { 
        success: false, 
        error: "Ya existe una configuración con esta clave" 
      };
    }

    const config = await prisma.siteConfig.create({
      data: {
        key: key.trim(),
        value,
        description: description?.trim() || null,
        category: category.trim()
      }
    });

    return { 
      success: true, 
      data: config,
      message: "Configuración creada correctamente"
    };
  } catch (error) {
    console.error("Error creating site config:", error);
    return { 
      success: false, 
      error: "Error al crear la configuración" 
    };
  }
}

// Actualizar configuración existente
export async function updateSiteConfig(id: number, formData: SiteConfigFormData) {
  try {
    const { key, value, description, category } = formData;

    // Verificar que la configuración existe
    const existingConfig = await prisma.siteConfig.findUnique({
      where: { id }
    });

    if (!existingConfig) {
      return { 
        success: false, 
        error: "Configuración no encontrada" 
      };
    }

    // Validaciones
    if (!key.trim()) {
      return { 
        success: false, 
        error: "La clave es requerida" 
      };
    }

    if (!category.trim()) {
      return { 
        success: false, 
        error: "La categoría es requerida" 
      };
    }

    // Verificar conflicto de clave (solo si cambió la clave)
    if (key !== existingConfig.key) {
      const keyConflict = await prisma.siteConfig.findUnique({
        where: { key }
      });

      if (keyConflict) {
        return { 
          success: false, 
          error: "Ya existe otra configuración con esta clave" 
        };
      }
    }

    const updatedConfig = await prisma.siteConfig.update({
      where: { id },
      data: {
        key: key.trim(),
        value,
        description: description?.trim() || null,
        category: category.trim(),
        updatedAt: new Date()
      }
    });

    return { 
      success: true, 
      data: updatedConfig,
      message: "Configuración actualizada correctamente"
    };
  } catch (error) {
    console.error("Error updating site config:", error);
    return { 
      success: false, 
      error: "Error al actualizar la configuración" 
    };
  }
}

// Eliminar configuración
export async function deleteSiteConfig(id: number) {
  try {
    // Verificar que la configuración existe
    const existingConfig = await prisma.siteConfig.findUnique({
      where: { id }
    });

    if (!existingConfig) {
      return { 
        success: false, 
        error: "Configuración no encontrada" 
      };
    }

    await prisma.siteConfig.delete({
      where: { id }
    });

    return { 
      success: true, 
      message: "Configuración eliminada correctamente" 
    };
  } catch (error) {
    console.error("Error deleting site config:", error);
    return { 
      success: false, 
      error: "Error al eliminar la configuración" 
    };
  }
}

// Helper para obtener valores específicos con tipos
export async function getSiteConfigValue<T>(key: string, defaultValue?: T): Promise<T | null> {
  try {
    const config = await prisma.siteConfig.findUnique({
      where: { key }
    });

    if (!config) {
      return defaultValue || null;
    }

    return config.value as T;
  } catch (error) {
    console.error(`Error getting site config value for key ${key}:`, error);
    return defaultValue || null;
  }
}

// Helper para configuraciones comunes
export async function getAppearanceConfig() {
  return getSiteConfigsByCategory("appearance");
}

export async function getGeneralConfig() {
  return getSiteConfigsByCategory("general");
}

export async function getBusinessConfig() {
  return getSiteConfigsByCategory("business");
}