"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

// Tipos para productos basados en tu schema
export type Product = {
  id: number;
  title: string;
  slug: string;
  description: string;
  priceCents: number;
  currency: string;
  inStock: number;
  weightGrams?: number | null;
  imagesJson?: any | null;
  storeId: number;
  categoryId?: number | null;
  isActive?: boolean;
  createdAt: Date;
  updatedAt: Date;
  store?: {
    id: number;
    name: string;
    slug: string;
  };
  category?: {
    id: number;
    name: string;
  } | null;
};

export type ProductFormData = {
  title: string;
  slug: string;
  description: string;
  priceCents: number;
  inStock: number;
  weightGrams?: number;
  imagesJson?: any;
  storeId: number;
  categoryId?: number;
  isActive?: boolean;
};

// Obtener todos los productos de una tienda (o todas las tiendas del usuario)
export async function fetchProducts(storeId?: number, userId?: number): Promise<Product[]> {
  try {
    const whereClause: any = {};

    // Si se proporciona storeId, filtrar por tienda específica
    if (storeId) {
      whereClause.storeId = storeId;
    }
    
    // Si se proporciona userId, filtrar por tiendas del usuario
    if (userId) {
      whereClause.store = {
        ownerId: userId
      };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return products;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw new Error("No se pudieron cargar los productos");
  }
}

// Obtener producto por ID
export async function fetchProductById(id: number): Promise<Product | null> {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return product;
  } catch (error) {
    console.error("Error fetching product:", error);
    throw new Error("No se pudo cargar el producto");
  }
}

//Obtener product por slug
export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        variants: true, // 👈 Esto incluye todos los campos de las variantes
      },
    });

    return product
  } catch (error) {
    console.error("Error fetching product by slug:", error)
    throw new Error("No se pudo cargar el producto")
  }
}

// Crear nuevo producto
export async function createProductAction(formData: ProductFormData): Promise<Product> {
  try {
    // Verificar que la tienda exista y pertenezca al usuario
    const store = await prisma.store.findUnique({
      where: { id: formData.storeId },
    });

    if (!store) {
      throw new Error("Tienda no encontrada");
    }

    // Verificar que el slug sea único en la tienda
    const existingProduct = await prisma.product.findFirst({
      where: {
        storeId: formData.storeId,
        slug: formData.slug,
      },
    });

    if (existingProduct) {
      throw new Error("Ya existe un producto con ese slug en esta tienda");
    }

    const newProduct = await prisma.product.create({
      data: {
        title: formData.title,
        slug: formData.slug,
        description: formData.description,
        priceCents: formData.priceCents, // Convertir a centavos
        inStock: formData.inStock,
        weightGrams: formData.weightGrams,
        image: formData.image,
        imagesJson: formData.imagesJson || [],
        storeId: formData.storeId,
        categoryId: formData.categoryId || null,
      },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    revalidatePath("/customer/products");
    return newProduct;
  } catch (error) {
    console.error("Error creating product:", error);
    throw new Error(error instanceof Error ? error.message : "No se pudo crear el producto");
  }
}

// Actualizar producto
export async function updateProductAction(
  id: number,
  formData: Partial<ProductFormData>
): Promise<Product> {
  try {
    // Verificar que el producto exista
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new Error("Producto no encontrado");
    }

    // Verificar slug único dentro de la tienda
    if (formData.slug && formData.slug !== existingProduct.slug) {
      const slugConflict = await prisma.product.findFirst({
        where: {
          slug: formData.slug,
          storeId: formData.storeId || existingProduct.storeId,
          id: { not: id },
        },
      });

      if (slugConflict) {
        throw new Error("Ya existe un producto con ese slug en esta tienda");
      }
    }

    // Preparar los datos para actualizar
    const updateData: any = {
      ...formData,
    };

    // Convertir precio a centavos si se proporciona
    if (formData.priceCents !== undefined) {
      updateData.priceCents = formData.priceCents;
    }

    // Relaciones (store y category)
    if (formData.storeId) {
      updateData.store = { connect: { id: formData.storeId } };
      delete updateData.storeId; // Eliminar storeId crudo
    }

    if (formData.categoryId) {
      updateData.category = { connect: { id: formData.categoryId } };
      delete updateData.categoryId; // Eliminar categoryId crudo
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    revalidatePath("/customer/products");
    return updatedProduct;

  } catch (error) {
    console.error("Error updating product:", error);
    throw new Error(
      error instanceof Error ? error.message : "No se pudo actualizar el producto"
    );
  }
}

// Eliminar producto
export async function deleteProductAction(id: number): Promise<void> {
  try {
    // Verificar que el producto exista
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new Error("Producto no encontrado");
    }

    await prisma.product.delete({
      where: { id },
    });

    revalidatePath("/customer/products");
  } catch (error) {
    console.error("Error deleting product:", error);
    throw new Error("No se pudo eliminar el producto");
  }
}

// Obtener categorías
export async function fetchCategories() {
  try {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return categories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw new Error("No se pudieron cargar las categorías");
  }
}

// Obtener tiendas del usuario
export async function fetchUserStores(userId: number) {
  try {
    const stores = await prisma.store.findMany({
      where: {
        ownerId: userId,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        logo: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return stores;
  } catch (error) {
    console.error("Error fetching user stores:", error);
    throw new Error("No se pudieron cargar las tiendas");
  }
}

// Generar slug automático desde el título
export async function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 100);
}

// Verificar disponibilidad de slug
export async function checkSlugAvailability(slug: string, storeId: number, productId?: number): Promise<boolean> {
  try {
    const whereClause: any = {
      slug,
      storeId,
    };

    if (productId) {
      whereClause.id = { not: productId };
    }

    const existingProduct = await prisma.product.findFirst({
      where: whereClause,
    });

    return !existingProduct;
  } catch (error) {
    console.error("Error checking slug availability:", error);
    return false;
  }
}