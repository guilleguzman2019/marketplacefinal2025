"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createOrder(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const userId = Number(session.user.id);

  try {
    // Obtener el carrito del usuario
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                store: true,
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new Error("Cart is empty");
    }

    // Obtener o crear la dirección
    let address;
    const addressId = formData.get("addressId");

    if (addressId === "new") {
      // Crear nueva dirección
      address = await prisma.address.create({
        data: {
          userId,
          fullName: formData.get("fullName") as string,
          street: formData.get("street") as string,
          city: formData.get("city") as string,
          state: formData.get("state") as string,
          postalCode: formData.get("postalCode") as string,
          country: formData.get("country") as string,
          phone: (formData.get("phone") as string) || null,
        },
      });
    } else {
      // Usar dirección existente
      address = await prisma.address.findFirst({
        where: {
          id: Number(addressId),
          userId,
        },
      });

      if (!address) {
        throw new Error("Dirección no válida");
      }
    }

    // Leer shippingInfo enviado desde frontend
    const shippingInfo = JSON.parse(
      formData.get("shippingInfo") as string
    ) as Array<{
      storeId: number;
      rate: number;
      method: {
        id: number;
        name: string;
        type: string;
        coverageType: string;
      } | null;
      province: string;
    }>;

    // Agrupar items por tienda
    const itemsByStore = cart.items.reduce((acc, item) => {
      const storeId = item.product.storeId;
      if (!acc[storeId]) {
        acc[storeId] = {
          store: item.product.store,
          items: [],
          subtotalCents: 0,
          shippingPriceCents: 0,
          shippingMethodId: null,
        };
      }

      const itemSubtotal = item.product.priceCents * item.quantity;
      acc[storeId].items.push({
        productId: item.product.id,
        quantity: item.quantity,
        priceCents: item.product.priceCents,
        title: item.product.title,
      });
      acc[storeId].subtotalCents += itemSubtotal;

      // Asignar shipping info si existe
      const shippingForStore = shippingInfo.find((s) => s.storeId === storeId);

      if (shippingForStore) {
        acc[storeId].shippingPriceCents = shippingForStore.rate;
        acc[storeId].shippingMethodId = shippingForStore.method
          ? shippingForStore.method.id
          : null;
      }

      return acc;
    }, {} as Record<number, any>);

    // Calcular total general (subtotal + shipping)
    const totalCents = Object.values(itemsByStore).reduce(
      (sum: number, storeData: any) =>
        sum + storeData.subtotalCents + (storeData.shippingPriceCents || 0),
      0
    );

    // Crear la orden principal
    const order = await prisma.order.create({
      data: {
        userId,
        totalCents,
        addressId: Number(addressId),
        subOrders: {
          create: Object.entries(itemsByStore).map(
            ([storeId, storeData]: [string, any]) => ({
              storeId: Number(storeId),
              subtotalCents: storeData.subtotalCents,
              shippingPriceCents: storeData.shippingPriceCents || 0,
              shippingMethodId: storeData.shippingMethodId,
              totalCents: storeData.subtotalCents + (storeData.shippingPriceCents || 0),
              items: {
                create: storeData.items,
              },
            })
          ),
        },
      },
      include: {
        subOrders: {
          include: {
            items: true,
            store: true,
          },
        },
      },
    });

    // Limpiar el carrito
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    // Revalidar path
    revalidatePath("/cart");

    return { success: true, orderId: order.id };
  } catch (error) {
    console.error("Checkout error:", error);
    throw new Error(error instanceof Error ? error.message : "Checkout failed");
  }
}
