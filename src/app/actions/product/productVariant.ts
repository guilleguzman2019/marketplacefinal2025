'use server';

import { prisma } from '@/lib/prisma';
import type { ProductVariant as PrismaProductVariant } from '@prisma/client';

// 🔹 Exportamos el tipo del modelo Prisma para usarlo en el store
export type ProductVariant = PrismaProductVariant;

// 🧩 Tipo usado por el store y para crear/actualizar
export type ProductVariantFormData = {
  productId: number;
  name?: string;
  sku?: string;
  priceCents?: number;
  inStock?: number;
  isActive?: boolean;
  attributes?: any;
  images?: string[];
};


// 🔹 Crear una variante
export async function createVariantAction(
  data: ProductVariantFormData
): Promise<ProductVariant> {
  try {
    const variant = await prisma.productVariant.create({
      data,
    });
    return variant;
  } catch (error) {
    console.error('❌ Error al crear variante:', error);
    throw new Error('No se pudo crear la variante');
  }
}

// 🔹 Actualizar una variante existente
export async function updateVariantAction(
  id: number,
  data: Partial<ProductVariantFormData>
): Promise<ProductVariant> {
  try {
    const updated = await prisma.productVariant.update({
      where: { id },
      data,
    });
    return updated;
  } catch (error) {
    console.error('❌ Error al actualizar variante:', error);
    throw new Error('No se pudo actualizar la variante');
  }
}

// 🔹 Eliminar una variante
export async function deleteVariantAction(id: number): Promise<{ success: boolean }> {
  try {
    await prisma.productVariant.delete({
      where: { id },
    });
    return { success: true };
  } catch (error) {
    console.error('❌ Error al eliminar variante:', error);
    throw new Error('No se pudo eliminar la variante');
  }
}

