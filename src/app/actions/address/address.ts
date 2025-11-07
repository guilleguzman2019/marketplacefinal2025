"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export interface AddressFormData {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  isDefault: boolean;
}

export interface Address {
  id: number;
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string | null;
  isDefault: boolean;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export async function fetchAddresses(): Promise<Address[]> {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const addresses = await prisma.address.findMany({
      where: {
        userId: parseInt(session.user.id)
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' }
      ]
    });
    
    return addresses;
  } catch (error) {
    console.error("Error fetching addresses:", error);
    throw new Error("No se pudieron cargar las direcciones");
  }
}

export async function createAddressAction(data: AddressFormData) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Si se marca como default, quitar el default de las demás direcciones
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { 
          userId,
          isDefault: true 
        },
        data: { isDefault: false }
      });
    }

    const address = await prisma.address.create({
      data: {
        ...data,
        userId: userId
      }
    });

    revalidatePath("/dashboard/addresses");
    return address;
  } catch (error) {
    console.error("Error creating address:", error);
    throw error;
  }
}

export async function updateAddressAction(id: number, data: AddressFormData) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Verificar que la dirección pertenece al usuario
    const existingAddress = await prisma.address.findFirst({
      where: { 
        id,
        userId 
      }
    });

    if (!existingAddress) {
      throw new Error("Dirección no encontrada");
    }

    // Si se marca como default, quitar el default de las demás direcciones
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { 
          userId,
          isDefault: true,
          id: { not: id }
        },
        data: { isDefault: false }
      });
    }

    const address = await prisma.address.update({
      where: { id },
      data: data
    });

    revalidatePath("/dashboard/addresses");
    return address;
  } catch (error) {
    console.error("Error updating address:", error);
    throw error;
  }
}

export async function deleteAddressAction(id: number) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Verificar que la dirección pertenece al usuario
    const existingAddress = await prisma.address.findFirst({
      where: { 
        id,
        userId 
      }
    });

    if (!existingAddress) {
      throw new Error("Dirección no encontrada");
    }

    // No permitir eliminar si es la única dirección
    const addressCount = await prisma.address.count({
      where: { userId }
    });

    if (addressCount <= 1) {
      throw new Error("No podés eliminar tu única dirección");
    }

    await prisma.address.delete({
      where: { id }
    });

    // Si se eliminó la dirección default, establecer otra como default
    if (existingAddress.isDefault) {
      const remainingAddress = await prisma.address.findFirst({
        where: { userId }
      });

      if (remainingAddress) {
        await prisma.address.update({
          where: { id: remainingAddress.id },
          data: { isDefault: true }
        });
      }
    }

    revalidatePath("/dashboard/addresses");
    return { success: true };
  } catch (error) {
    console.error("Error deleting address:", error);
    throw error;
  }
}

export async function setDefaultAddressAction(id: number) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      throw new Error("Usuario no autenticado");
    }

    const userId = parseInt(session.user.id);

    // Verificar que la dirección pertenece al usuario
    const address = await prisma.address.findFirst({
      where: { 
        id,
        userId 
      }
    });

    if (!address) {
      throw new Error("Dirección no encontrada");
    }

    // Quitar el default de todas las direcciones
    await prisma.address.updateMany({
      where: { 
        userId,
        isDefault: true 
      },
      data: { isDefault: false }
    });

    // Establecer la nueva dirección como default
    await prisma.address.update({
      where: { id },
      data: { isDefault: true }
    });

    revalidatePath("/dashboard/addresses");
    return { success: true };
  } catch (error) {
    console.error("Error setting default address:", error);
    throw error;
  }
}