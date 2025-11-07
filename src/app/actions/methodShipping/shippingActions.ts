// app/actions/methodShipping/shippingActions.ts
"use server";

import { prisma } from "@/lib/prisma";


export async function createMethod(data: any) {
  const { zones, ...methodData } = data;
  
  return prisma.storeShippingMethod.create({
    data: {
      ...methodData,
      zones: zones && zones.length > 0 ? {
        create: zones.map((zone: any) => ({
          province: zone.province,
          priceCents: zone.priceCents,
        }))
      } : undefined,
    },
    include: { zones: true },
  });
}

export async function updateMethod(id: number, data: any) {
  const { zones = [], ...methodData } = data;

  // 🚧 1. Obtener las zonas actuales
  const existing = await prisma.storeShippingMethod.findUnique({
    where: { id },
    include: { zones: true },
  });

  if (!existing) throw new Error("Método no encontrado");

  // 🚧 2. Determinar qué zonas crear, actualizar o eliminar
  const zonesToUpdate = zones.filter((z: any) => z.id);
  const zonesToCreate = zones.filter((z: any) => !z.id);
  const zonesToDelete = existing.zones.filter(
    (z: any) => !zones.some((nz: any) => nz.id === z.id)
  );

  // 🚀 3. Ejecutar todo en una transacción
  const result = await prisma.$transaction(async (tx) => {
    // 3.1 Actualizar método
    const updatedMethod = await tx.storeShippingMethod.update({
      where: { id },
      data: methodData,
    });

    // 3.2 Actualizar zonas existentes
    for (const z of zonesToUpdate) {
      await tx.shippingZoneRate.update({
        where: { id: z.id },
        data: {
          province: z.province,
          priceCents: z.priceCents,
        },
      });
    }

    // 3.3 Crear nuevas zonas
    if (zonesToCreate.length > 0) {
      await tx.shippingZoneRate.createMany({
        data: zonesToCreate.map((z: any) => ({
          shippingMethodId: id,
          province: z.province,
          priceCents: z.priceCents,
        })),
      });
    }

    // 3.4 Eliminar zonas quitadas
    if (zonesToDelete.length > 0) {
      await tx.shippingZoneRate.deleteMany({
        where: { id: { in: zonesToDelete.map((z) => z.id) } },
      });
    }

    // 3.5 Devolver método con zonas actualizadas
    return tx.storeShippingMethod.findUnique({
      where: { id },
      include: { zones: true },
    });
  });

  return result;
}

export async function deleteMethod(id: number) {
  return prisma.storeShippingMethod.delete({
    where: { id },
  });
}

