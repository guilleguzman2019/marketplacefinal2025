// lib/orders.ts
import { PrismaClient, OrderStatus } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Marca una orden y sus subórdenes como pagadas.
 * Además, actualiza los payouts existentes a "approved".
 */
export async function markOrderAsPaid(orderId: number) {
  try {
    // 1️⃣ Buscar la orden con sus subórdenes y payouts asociados
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        subOrders: {
          include: { payout: true },
        },
      },
    });

    if (!order) {
      console.error(`❌ Orden no encontrada: ${orderId}`);
      return null;
    }

    // 2️⃣ Si ya está pagada o procesando, no hacemos nada
    if (
      order.status === OrderStatus.PAID ||
      order.status === OrderStatus.PROCESSING
    ) {
      console.log(`ℹ️ Orden ${orderId} ya estaba marcada como pagada.`);
      return order;
    }

    // 3️⃣ Actualizar la orden principal
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.PAID,
        updatedAt: new Date(),
      },
    });

    // 4️⃣ Actualizar todas las StoreOrder relacionadas
    await prisma.storeOrder.updateMany({
      where: { orderId },
      data: {
        status: OrderStatus.PAID,
        updatedAt: new Date(),
      },
    });

    // 5️⃣ Actualizar los Payouts asociados a las subórdenes → status = "approved"
    const storeOrderIds = order.subOrders.map((s) => s.id);
    if (storeOrderIds.length > 0) {
      await prisma.payout.updateMany({
        where: {
          storeOrderId: { in: storeOrderIds },
          status: "pending",
        },
        data: {
          status: "approved",
          paidAt: new Date(),
        },
      });

      console.log(`💸 Payouts de la orden ${orderId} actualizados a "approved"`);
    }

    console.log(`✅ Orden ${orderId} marcada como PAID correctamente.`);
    return updatedOrder;
  } catch (error) {
    console.error("❌ Error al marcar la orden como pagada:", error);
    throw error;
  }
}
