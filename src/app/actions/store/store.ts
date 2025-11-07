"use server";

import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

export type Store = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  ownerId: number;
  createdAt?: Date;
  updatedAt?: Date;
};

// Tipo para crear tienda (sin campos auto-generados)
export type StoreFormData = Omit<Store, "id" | "slug" | "createdAt" | "updatedAt">;

// Obtener todas las tiendas
export async function fetchStores(): Promise<Store[]> {
  try {
    const stores = await prisma.store.findMany({
      orderBy: { id: "asc" },
    });
    return stores;
  } catch (error) {
    console.error("Error fetching stores:", error);
    throw new Error("No se pudieron obtener las tiendas");
  }
}

// Crear una tienda - CORREGIDO: ahora retorna Store
export async function createStoreAction(input: StoreFormData): Promise<Store> {
  try {
    let baseSlug = slugify(input.name);
    let uniqueSlug = baseSlug;
    let counter = 1;

    // Buscar si el slug ya existe
    while (await prisma.store.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const newStore = await prisma.store.create({
      data: {
        name: input.name,
        slug: uniqueSlug,
        description: input.description,
        logo: input.logo,
        ownerId: input.ownerId,
      },
    });

    return newStore; // ← Ahora retorna la tienda creada
    
  } catch (error) {
    console.error("Error creating store:", error);
    throw new Error("No se pudo crear la tienda");
  }
}

// Actualizar una tienda - CORREGIDO: ahora retorna Store
export async function updateStoreAction(input: Store): Promise<Store> {
  try {
    const updatedStore = await prisma.store.update({
      where: { id: input.id },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description,
        logo: input.logo,
      },
    });

    return updatedStore; // ← Ahora retorna la tienda actualizada
  } catch (error) {
    console.error("Error updating store:", error);
    throw new Error("No se pudo actualizar la tienda");
  }
}

// Eliminar una tienda (mantiene void ya que no necesitamos retornar nada)
export async function deleteStoreAction(id: number): Promise<void> {
  try {
    await prisma.store.delete({
      where: { id },
    });
  } catch (error) {
    console.error("Error deleting store:", error);
    throw new Error("No se pudo eliminar la tienda");
  }
}