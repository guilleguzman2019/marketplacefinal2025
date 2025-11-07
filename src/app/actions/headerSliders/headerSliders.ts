// actions/header-sliders-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { uploadImage, deleteImage } from "@/app/actions/image/image"; // Ajusta la ruta

export type HeaderSliderFormData = {
  title: string;
  subtitle?: string | null;
  image: string; // base64 string o URL existente
  buttonText?: string | null;
  buttonLink?: string | null;
  active: boolean;
  order: number;
};

// Obtener todos los sliders
export async function getHeaderSliders() {
  try {
    const sliders = await prisma.headerSlider.findMany({
      orderBy: { order: 'asc' }
    });
    return { success: true, data: sliders };
  } catch (error) {
    console.error("Error fetching header sliders:", error);
    return { 
      success: false, 
      error: "Error al obtener los sliders" 
    };
  }
}

// Obtener un slider por ID
export async function getHeaderSlider(id: number) {
  try {
    const slider = await prisma.headerSlider.findUnique({
      where: { id }
    });

    if (!slider) {
      return { 
        success: false, 
        error: "Slider no encontrado" 
      };
    }

    return { success: true, data: slider };
  } catch (error) {
    console.error("Error fetching header slider:", error);
    return { 
      success: false, 
      error: "Error al obtener el slider" 
    };
  }
}

// Crear nuevo slider
export async function createHeaderSlider(formData: HeaderSliderFormData) {
  try {
    const { title, subtitle, image, buttonText, buttonLink, active, order } = formData;

    // Validaciones
    if (!title.trim() || !image.trim()) {
      return { 
        success: false, 
        error: "Título e imagen son requeridos" 
      };
    }

    // Verificar conflicto de orden
    const existingOrder = await prisma.headerSlider.findFirst({
      where: { order }
    });

    if (existingOrder) {
      return { 
        success: false, 
        error: "Ya existe un slider con este orden" 
      };
    }

    let imageUrl = image;

    // Si la imagen es base64 (nueva imagen), subirla
    if (image.startsWith('data:image')) {
      try {
        imageUrl = await uploadImage(image);
      } catch (uploadError) {
        console.error("Error uploading image:", uploadError);
        return { 
          success: false, 
          error: "Error al subir la imagen" 
        };
      }
    }

    // Crear el slider
    const slider = await prisma.headerSlider.create({
      data: {
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        image: imageUrl,
        buttonText: buttonText?.trim() || null,
        buttonLink: buttonLink?.trim() || null,
        active,
        order
      }
    });

    return { 
      success: true, 
      data: slider,
      message: "Slider creado correctamente"
    };
  } catch (error) {
    console.error("Error creating header slider:", error);
    return { 
      success: false, 
      error: "Error al crear el slider" 
    };
  }
}

// Actualizar slider existente
export async function updateHeaderSlider(id: number, formData: HeaderSliderFormData) {
  try {
    const { title, subtitle, image, buttonText, buttonLink, active, order } = formData;

    // Verificar que el slider existe
    const existingSlider = await prisma.headerSlider.findUnique({
      where: { id }
    });

    if (!existingSlider) {
      return { 
        success: false, 
        error: "Slider no encontrado" 
      };
    }

    // Validaciones
    if (!title.trim() || !image.trim()) {
      return { 
        success: false, 
        error: "Título e imagen son requeridos" 
      };
    }

    // Verificar conflicto de orden (solo si cambió el orden)
    if (order !== existingSlider.order) {
      const orderConflict = await prisma.headerSlider.findFirst({
        where: { 
          order,
          id: { not: id }
        }
      });

      if (orderConflict) {
        return { 
          success: false, 
          error: "Ya existe otro slider con este orden" 
        };
      }
    }

    let imageUrl = image;
    let shouldDeleteOldImage = false;

    // Si la imagen es base64 (nueva imagen), subirla y marcar la vieja para eliminar
    if (image.startsWith('data:image')) {
      try {
        imageUrl = await uploadImage(image);
        shouldDeleteOldImage = true;
      } catch (uploadError) {
        console.error("Error uploading image:", uploadError);
        return { 
          success: false, 
          error: "Error al subir la imagen" 
        };
      }
    }

    // Actualizar el slider
    const updatedSlider = await prisma.headerSlider.update({
      where: { id },
      data: {
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        image: imageUrl,
        buttonText: buttonText?.trim() || null,
        buttonLink: buttonLink?.trim() || null,
        active,
        order,
        updatedAt: new Date()
      }
    });

    // Eliminar imagen anterior si se subió una nueva
    if (shouldDeleteOldImage && existingSlider.image) {
      try {
        await deleteImage(existingSlider.image);
      } catch (deleteError) {
        console.error("Error deleting old image:", deleteError);
        // No fallamos la operación principal si no se puede eliminar la imagen vieja
      }
    }

    return { 
      success: true, 
      data: updatedSlider,
      message: "Slider actualizado correctamente"
    };
  } catch (error) {
    console.error("Error updating header slider:", error);
    return { 
      success: false, 
      error: "Error al actualizar el slider" 
    };
  }
}

// Eliminar slider
export async function deleteHeaderSlider(id: number) {
  try {
    // Verificar que el slider existe
    const existingSlider = await prisma.headerSlider.findUnique({
      where: { id }
    });

    if (!existingSlider) {
      return { 
        success: false, 
        error: "Slider no encontrado" 
      };
    }

    // Eliminar el slider
    await prisma.headerSlider.delete({
      where: { id }
    });

    // Eliminar la imagen asociada
    if (existingSlider.image) {
      try {
        await deleteImage(existingSlider.image);
      } catch (deleteError) {
        console.error("Error deleting image:", deleteError);
        // No fallamos la operación principal si no se puede eliminar la imagen
      }
    }

    return { 
      success: true, 
      message: "Slider eliminado correctamente" 
    };
  } catch (error) {
    console.error("Error deleting header slider:", error);
    return { 
      success: false, 
      error: "Error al eliminar el slider" 
    };
  }
}

// Reordenar sliders (opcional - útil para drag & drop)
export async function reorderHeaderSliders(orderedIds: number[]) {
  try {
    const updatePromises = orderedIds.map((id, index) =>
      prisma.headerSlider.update({
        where: { id },
        data: { order: index + 1 }
      })
    );

    await Promise.all(updatePromises);

    return { 
      success: true, 
      message: "Sliders reordenados correctamente" 
    };
  } catch (error) {
    console.error("Error reordering header sliders:", error);
    return { 
      success: false, 
      error: "Error al reordenar los sliders" 
    };
  }
}