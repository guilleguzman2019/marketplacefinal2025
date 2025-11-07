"use server"

import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function addToCartAction(productId: number, quantity: number = 1) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado")
    }

    const userId = parseInt(session.user.id)

    // 🛒 Buscar si el usuario ya tiene un carrito
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: true },
    })

    // Si no existe, lo creamos
    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId,
        },
      })
    }

    // 🔍 Verificar si el producto ya está en el carrito
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
      },
    })

    if (existingItem) {
      // 🔄 Actualizar cantidad si ya existe
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: existingItem.quantity + quantity,
        },
      })
    } else {
      // ➕ Crear nuevo item si no está
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      })
    }

    revalidatePath("/cart") // Opcional, si tenés página de carrito
    return { success: true }
  } catch (error) {
    console.error("Error en addToCartAction:", error)
    throw new Error("No se pudo agregar el producto al carrito")
  }
}
