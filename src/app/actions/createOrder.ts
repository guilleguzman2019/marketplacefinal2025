// app/actions/createOrder.ts
"use server"

import { prisma } from "@/lib/prisma"

export async function createOrder({ userId, stores, shippingSelections, addressId }) {
  if (!userId) throw new Error("Missing userId")

  return await prisma.$transaction(async (tx) => {
    const storeData = await Promise.all(
      Object.entries(stores).map(async ([storeId, items]) => {
        // ✅ Calcular subtotal (usando precio de variante si existe)
        const subtotal = items.reduce((acc, item) => {
          const price = Number(item.variant?.priceCents) || Number(item.product?.priceCents) || 0
          const qty = Number(item.quantity) || 0
          return acc + price * qty
        }, 0)

        const shippingZoneId = shippingSelections[storeId]

        const shippingZone = shippingZoneId
          ? await tx.shippingZoneRate.findUnique({
              where: { id: shippingZoneId },
              include: { shippingMethod: true },
            })
          : null

        const shipping = Number(shippingZone?.priceCents) || 0
        const shippingMethodId = shippingZone?.shippingMethod.id ?? null
        const total = subtotal + shipping

        return {
          storeId: Number(storeId),
          subtotal,
          shipping,
          shippingMethodId,
          total,
          items
        }
      })
    )

    const totalOrderCents = storeData.reduce((acc, s) => acc + s.total, 0)

    // ✅ Crear orden principal con subórdenes e ítems
    const order = await tx.order.create({
      data: {
        user: { connect: { id: userId } },
        totalCents: totalOrderCents,
        address: { connect: { id: addressId } },
        subOrders: {
          create: storeData.map(s => ({
            storeId: s.storeId,
            subtotalCents: s.subtotal,
            shippingPriceCents: s.shipping,
            shippingMethodId: s.shippingMethodId,
            totalCents: s.total,
            items: {
              create: s.items.map(i => ({
                productId: i.productId,
                variantId: i.variantId,
                quantity: i.quantity,
                priceCents: Number(i.variant?.priceCents) || Number(i.product?.priceCents) || 0,
                title: i.product?.title || "",
                variantName: i.variant?.name || null
              }))
            }
          }))
        }
      },
      include: {
        subOrders: {
          include: {
            items: true
          }
        }
      }
    })

    // ✅ Descontar stock (de variantes o productos principales)
    for (const subOrder of order.subOrders) {
      for (const item of subOrder.items) {
        const qty = Number(item.quantity) || 0

        if (item.variantId) {
          // Verificar stock de la variante
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
            select: { inStock: true, name: true }
          })
          if (!variant) throw new Error(`Variante no encontrada`)
          if (variant.inStock < qty) {
            throw new Error(`Stock insuficiente para la variante: ${variant.name}`)
          }

          // Descontar stock de la variante
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { inStock: { decrement: qty } },
          })
        } else {
          // Verificar stock del producto principal
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { inStock: true, title: true }
          })
          if (!product) throw new Error(`Producto no encontrado`)
          if (product.inStock < qty) {
            throw new Error(`Stock insuficiente para el producto: ${product.title}`)
          }

          // Descontar stock del producto principal
          await tx.product.update({
            where: { id: item.productId },
            data: { inStock: { decrement: qty } },
          })
        }
      }
    }

    // ✅ Crear payouts de cada suborden (90% para el vendedor)
    await Promise.all(
      order.subOrders.map(subOrder =>
        tx.payout.create({
          data: {
            storeId: subOrder.storeId,
            storeOrderId: subOrder.id,
            amountCents: Math.round(subOrder.totalCents * 0.90),
            status: "pending"
          }
        })
      )
    )

    return order
  })
}
