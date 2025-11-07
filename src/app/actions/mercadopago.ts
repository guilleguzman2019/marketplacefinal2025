"use server";

import { mpPreference } from "@/lib/mercadopago";

interface CreatePreferenceParams {
  orderId: number;
  items: Array<{
    id: string | number;
    title: string;
    unit_price: number;
    quantity: number;
    description?: string;
  }>;
  shippingCost: number;
  total: number;
  addressId: number;
}

export async function createCheckoutPreference({
  orderId,
  items,
  shippingCost,
  total,
  addressId,
}: CreatePreferenceParams) {
  try {
    const preference = await mpPreference.create({
      body: {
        // ✅ SOLO productos
        items: items.map((item) => ({
          id: item.id.toString(),
          title: item.title,
          unit_price: item.unit_price,
          quantity: item.quantity,
          description: item.description || `Producto: ${item.title}`,
          currency_id: "ARS",
        })),

        // ✅ Envío correcto para Mercado Pago
        shipments: {
          cost: shippingCost,
          mode: "not_specified", // o "custom" según tu flujo
        },

        back_urls: {
          success: `${process.env.NEXTAUTH_URL}/payment/success?order_id=${orderId}`,
          failure: `${process.env.NEXTAUTH_URL}/payment/failure?order_id=${orderId}`,
          pending: `${process.env.NEXTAUTH_URL}/payment/pending?order_id=${orderId}`,
        },

        notification_url: `${process.env.NEXTAUTH_URL}/api/webhook`,

        metadata: {
          order_id: orderId,
          address_id: addressId,
          total_amount: total,
          items_count: items.length,
        },

        payment_methods: {
          excluded_payment_types: [],
          installments: 12,
        },

        expires: false,
        statement_descriptor: "TU_TIENDA",
      },
    });

    return {
      init_point: preference.init_point!,
      preference_id: preference.id!,
    };
  } catch (error: any) {
    console.error("❌ Error MercadoPago");

    if (error instanceof Error) {
      console.error("Message:", error.message);
    }

    if (error?.cause) {
      console.error("Cause:", JSON.stringify(error.cause, null, 2));
    }

    if (error?.response?.data) {
      console.error("Response:", JSON.stringify(error.response.data, null, 2));
    }

    throw new Error("No se pudo crear la preferencia de pago");
  }
}
