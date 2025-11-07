"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth"; // o getServerSession() según tu setup

export async function getStoreShippingZonesAction(storeId: number) {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Unauthorized");

  // Buscar el usuario y su dirección principal
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      addresses: { where: { isDefault: true } },
    },
  });

  const province = user?.addresses[0]?.state;
  if (!province) {
    return {
      storeId,
      province: null,
      method: null,
      zones: [],
      selectedZone: null,
    };
  }

  // Buscar método de envío de la tienda
  const method = await prisma.storeShippingMethod.findUnique({
    where: { storeId },
    include: { zones: true },
  });

  if (!method) {
    return {
      storeId,
      province,
      method: null,
      zones: [],
      selectedZone: null,
    };
  }

  // Buscar la zona correspondiente a la provincia del usuario
  const selectedZone = method.zones.find(
    (z) => z.province.toLowerCase() === province.toLowerCase()
  );

  return {
    storeId,
    province,
    method: {
      id: method.id,
      name: method.name,
      type: method.type,
      coverageType: method.coverageType,
    },
    zones: method.zones,
    selectedZone,
  };
}
