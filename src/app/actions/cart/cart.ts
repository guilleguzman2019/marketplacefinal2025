// app/actions/cart/actions.ts
"use server"

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function addToCartAction(productId: number, variantId?: number, quantity: number = 1) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      throw new Error("Unauthorized")
    }

    if (!productId || quantity < 1) {
      throw new Error("Invalid product ID or quantity")
    }

    const userId = parseInt(session.user.id)

    // Verificar que el producto existe y está activo
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        isActive: true
      }
    })

    if (!product) {
      throw new Error("Product not found")
    }

    // Si hay variantId, verificar que la variante existe
    let variant = null
    if (variantId) {
      variant = await prisma.productVariant.findFirst({
        where: {
          id: variantId,
          productId: productId,
          isActive: true
        }
      })

      if (!variant) {
        throw new Error("Variant not found")
      }
    }

    // Verificar stock (usar stock de la variante si existe)
    const availableStock = variant ? variant.inStock : product.inStock
    if (quantity > availableStock) {
      throw new Error(`Only ${availableStock} items available in stock`)
    }

    // Buscar o crear carrito
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: { 
        items: {
          include: {
            variant: true
          }
        }
      }
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: { 
          items: {
            include: {
              variant: true
            }
          }
        }
      })
    }

    // ✅ SOLUCIÓN: Buscar en la base de datos con Prisma usando variantId ?? null
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: productId,
        variantId: variantId ?? null, // Convertir undefined a null
      },
    })

    if (existingItem) {
      // Actualizar cantidad
      const newQuantity = existingItem.quantity + quantity
      
      if (newQuantity > availableStock) {
        throw new Error(`Cannot add ${quantity} more items. Only ${availableStock - existingItem.quantity} more available`)
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity }
      })
    } else {
      // ✅ SOLUCIÓN: Agregar nuevo item usando variantId ?? null
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variantId ?? null, // Convertir undefined a null
          quantity
        }
      })
    }

    // Retornar el carrito actualizado
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                store: {
                  select: { name: true, slug: true }
                }
              }
            },
            variant: {
              select: {
                id: true,
                name: true,
                priceCents: true,
                attributes: true,
                images: true
              }
            }
          }
        }
      }
    })

    return updatedCart
  } catch (error) {
    console.error("Error adding item to cart:", error)
    throw error
  }
}

export async function updateCartItemQuantityAction(itemId: number, quantity: number) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      throw new Error("Unauthorized")
    }

    if (quantity < 1) {
      throw new Error("Quantity must be at least 1")
    }

    // Verificar que el item pertenece al usuario
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId: parseInt(session.user.id)
        }
      },
      include: {
        product: true,
        variant: true
      }
    })

    if (!cartItem) {
      throw new Error("Cart item not found")
    }

    // Verificar stock (usar stock de la variante si existe)
    const availableStock = cartItem.variant ? cartItem.variant.inStock : cartItem.product.inStock
    if (quantity > availableStock) {
      throw new Error(`Only ${availableStock} items available in stock`)
    }

    // Actualizar cantidad
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity }
    })

    return { success: true }
  } catch (error) {
    console.error("Error updating cart item:", error)
    throw error
  }
}

export async function removeCartItemAction(itemId: number) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      throw new Error("Unauthorized")
    }

    // Verificar que el item pertenece al usuario
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId: parseInt(session.user.id)
        }
      }
    })

    if (!cartItem) {
      throw new Error("Cart item not found")
    }

    // Eliminar item
    await prisma.cartItem.delete({
      where: { id: itemId }
    })

    return { success: true }
  } catch (error) {
    console.error("Error deleting cart item:", error)
    throw error
  }
}

export async function clearCartAction() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      throw new Error("Unauthorized")
    }

    const userId = parseInt(session.user.id)

    // Buscar el carrito del usuario
    const cart = await prisma.cart.findUnique({
      where: { userId }
    })

    if (!cart) {
      return { success: true } // No hay carrito que limpiar
    }

    // Eliminar todos los items del carrito
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id }
    })

    return { success: true }
  } catch (error) {
    console.error("Error clearing cart:", error)
    throw error
  }
}