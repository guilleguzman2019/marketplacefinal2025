"use server"
import {prisma} from "@/lib/prisma";

export async function getShippingOptions(storeId, userProvince) {
  const options = await prisma.storeShippingMethod.findMany({
    where: {
      storeId: Number(storeId), // usar parámetro
      active: true,
      zones: {
        some: { province: userProvince }
      }
    },
    include: {
      zones: {
        where: { province: userProvince }
      }
    }
  });

  console.log("Shipping options:", options); // <--- LOG EN SERVER
  return options;
}

export async function calculateStoreTotals({
  cartItems,
  selectedShippingMethodZoneId
}) {
  if (!selectedShippingMethodZoneId) throw new Error("No se seleccionó zona de envío");

  // Traemos la zona de envío seleccionada
  const zone = await prisma.shippingZoneRate.findUnique({
    where: { id: selectedShippingMethodZoneId },
    include: { shippingMethod: true } // incluimos el método para el nombre y tipo
  });

  if (!zone) throw new Error("Zona de envío no encontrada");

  // Calcular subtotal usando precio de variante si existe
  const subtotal = cartItems.reduce((acc, item) => {
    // Usar precio de la variante si existe, sino del producto
    const itemPrice = item.variant?.priceCents || item.product.priceCents;
    return acc + itemPrice * item.quantity;
  }, 0);

  const shippingPrice = zone.priceCents ?? 0;

  return {
    subtotal,
    shipping: shippingPrice,
    total: subtotal + shippingPrice,
    methodName: zone.shippingMethod.name,
    methodType: zone.shippingMethod.type,
    zoneName: zone.province
  };
}
