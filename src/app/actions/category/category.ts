"use server";

import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";  // Si no lo has importado aún

// Generar un slug a partir del nombre (asíncrona para cumplir con Server Actions)
export const generateSlug = async (name: string) => {
  // Reemplazamos espacios por guiones y convertimos a minúsculas
  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  if (!baseSlug) {
    return `category-${Date.now()}`;
  }

  try {
    // Verificar si el baseSlug exacto está disponible
    const exactMatch = await prisma.category.findFirst({
      where: { slug: baseSlug },
    });

    if (!exactMatch) {
      return baseSlug;
    }

    // Buscar todos los slugs que siguen el patrón baseSlug-N
    const existingSlugs = await prisma.category.findMany({
      where: {
        slug: {
          startsWith: `${baseSlug}-`,
        },
      },
      select: { slug: true },
    });

    // Extraer números y encontrar el siguiente disponible
    let nextNumber = 1;
    const regex = new RegExp(`^${baseSlug}-(\\d+)$`);
    
    existingSlugs.forEach(slugObj => {
      const match = slugObj.slug.match(regex);
      if (match) {
        const num = parseInt(match[1]);
        if (num >= nextNumber) {
          nextNumber = num + 1;
        }
      }
    });

    return `${baseSlug}-${nextNumber}`;

  } catch (error) {
    console.error("Error generating slug:", error);
    return `${baseSlug}-${nanoid(4)}`;
  }
};

// Comprobar si el nombre ya está en uso
export const checkNameAvailability = async (name: string, id?: number) => {
  const existingCategory = await prisma.category.findUnique({
    where: { name },
  });

  if (!existingCategory) return true;

  // Si estamos editando, el id debe coincidir
  if (existingCategory.id === id) return true;

  return false;
};

// Comprobar si el slug ya está en uso
export const checkSlugAvailability = async (slug: string, id?: number) => {
  const existingCategory = await prisma.category.findUnique({
    where: { slug },
  });

  if (!existingCategory) return true;

  // Si estamos editando, el id debe coincidir
  if (existingCategory.id === id) return true;

  return false;
};

// Crear una nueva categoría
export const createCategoryAction = async (data: { name: string; slug?: string; image?: string }) => {
  // Generamos el slug si no se pasa
  const slug = data.slug || await generateSlug(data.name);

  const isNameAvailable = await checkNameAvailability(data.name);
  if (!isNameAvailable) {
    throw new Error("Ya existe una categoría con este nombre");
  }

  const isSlugAvailable = await checkSlugAvailability(slug);
  if (!isSlugAvailable) {
    throw new Error("Ya existe una categoría con este slug");
  }

  return await prisma.category.create({
    data: {
      name: data.name,
      slug,
      image: data.image || null,
    },
  });
};

// Actualizar una categoría existente
export const updateCategoryAction = async (id: number, data: { name: string; slug?: string; image?: string }) => {
  // Verificamos si el slug es necesario
  const slug = data.slug || await generateSlug(data.name);

  const isNameAvailable = await checkNameAvailability(data.name, id);
  if (!isNameAvailable) {
    throw new Error("Ya existe una categoría con este nombre");
  }

  const isSlugAvailable = await checkSlugAvailability(slug, id);
  if (!isSlugAvailable) {
    throw new Error("Ya existe una categoría con este slug");
  }

  return await prisma.category.update({
    where: { id },
    data: {
      name: data.name,
      slug,
      image: data.image || null,
    },
  });
};

// Eliminar una categoría
export const deleteCategoryAction = async (id: number) => {
  return await prisma.category.delete({
    where: { id },
  });
};

// Obtener las estadísticas de categorías
export const getCategoryStats = async () => {
  return await prisma.category.findMany({
    include: {
      products: true, // <-- aquí va true para incluir todos los productos
    },
  });
};
