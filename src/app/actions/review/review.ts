"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export interface ReviewFormData {
  rating: number;
  comment?: string;
}

export interface Review {
  id: number;
  rating: number;
  comment?: string | null;
  createdAt: string;
  updatedAt: string;
  product: {
    id: number;
    title: string;
    image: string;
    store: {
      id: number;
      name: string;
    };
  };
}

export async function fetchUserReviews(): Promise<Review[]> {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    const reviews = await prisma.review.findMany({
      where: {
        userId: userId
      },
      include: {
        product: {
          include: {
            store: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    // Convertir dates a string para serialización
    return reviews.map(review => ({
      ...review,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString()
    }));
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    throw new Error("No se pudieron cargar las reseñas");
  }
}

export async function updateReviewAction(id: number, data: ReviewFormData) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Verificar que la reseña pertenece al usuario
    const existingReview = await prisma.review.findFirst({
      where: { 
        id,
        userId 
      }
    });

    if (!existingReview) {
      throw new Error("Reseña no encontrada");
    }

    // Validar rating
    if (data.rating < 1 || data.rating > 5) {
      throw new Error("La calificación debe estar entre 1 y 5 estrellas");
    }

    // Validar longitud del comentario
    if (data.comment && data.comment.length > 500) {
      throw new Error("El comentario no puede tener más de 500 caracteres");
    }

    const review = await prisma.review.update({
      where: { id },
      data: {
        rating: data.rating,
        comment: data.comment || null,
        updatedAt: new Date()
      },
      include: {
        product: {
          include: {
            store: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    revalidatePath("/dashboard/reviews");
    return review;
  } catch (error) {
    console.error("Error updating review:", error);
    throw error;
  }
}

export async function deleteReviewAction(id: number) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Verificar que la reseña pertenece al usuario
    const existingReview = await prisma.review.findFirst({
      where: { 
        id,
        userId 
      }
    });

    if (!existingReview) {
      throw new Error("Reseña no encontrada");
    }

    await prisma.review.delete({
      where: { id }
    });

    revalidatePath("/dashboard/reviews");
    return { success: true };
  } catch (error) {
    console.error("Error deleting review:", error);
    throw error;
  }
}

// Opcional: Función para crear reseñas (si decides permitirlo más adelante)
export async function createReviewAction(productId: number, data: ReviewFormData) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Verificar que el usuario compró el producto
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId: productId,
        storeOrder: {
          order: {
            userId: userId
          }
        }
      }
    });

    if (!hasPurchased) {
      throw new Error("Solo podés dejar reseñas de productos que hayas comprado");
    }

    // Verificar que no existe ya una reseña para este producto
    const existingReview = await prisma.review.findFirst({
      where: {
        userId: userId,
        productId: productId
      }
    });

    if (existingReview) {
      throw new Error("Ya dejaste una reseña para este producto");
    }

    // Validaciones
    if (data.rating < 1 || data.rating > 5) {
      throw new Error("La calificación debe estar entre 1 y 5 estrellas");
    }

    if (data.comment && data.comment.length > 500) {
      throw new Error("El comentario no puede tener más de 500 caracteres");
    }

    const review = await prisma.review.create({
      data: {
        rating: data.rating,
        comment: data.comment || null,
        userId: userId,
        productId: productId
      },
      include: {
        product: {
          include: {
            store: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    revalidatePath("/dashboard/reviews");
    return review;
  } catch (error) {
    console.error("Error creating review:", error);
    throw error;
  }
}

// Función para obtener estadísticas de reseñas del usuario
export async function getUserReviewStats() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    const stats = await prisma.review.aggregate({
      where: {
        userId: userId
      },
      _count: {
        id: true
      },
      _avg: {
        rating: true
      }
    });

    return {
      totalReviews: stats._count.id,
      averageRating: stats._avg.rating || 0
    };
  } catch (error) {
    console.error("Error getting review stats:", error);
    throw new Error("No se pudieron cargar las estadísticas");
  }
}