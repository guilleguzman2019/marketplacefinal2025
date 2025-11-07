import { NextResponse } from "next/server";
import { mpPreference } from "@/lib/mercadopago";

export async function POST(req: Request) {
  const data = await req.json();

  console.log("📦 Body recibido:", data);


    const { orderId, items, shippingCost, total, addressId } = data;

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000";


  const mpBody = {
    items: items.map((item: any) => ({
      id: item.id.toString(),
      title: item.title,
      unit_price: item.unit_price,
      quantity: item.quantity,
      description: item.description || `Producto: ${item.title}`,
      currency_id: "ARS",
    })),
    shipments: {
      cost: shippingCost,
      mode: "not_specified",
    },
    back_urls: {
      success: `${appUrl}/payment/success?order_id=${orderId}`,
      failure: `${appUrl}/payment/failure?order_id=${orderId}`,
      pending: `${appUrl}/payment/pending?order_id=${orderId}`,
    },
    notification_url: `${process.env.NEXTAUTH_URL}/api/mercadopago/webhook`,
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
  };

  try {
    const preference = await mpPreference.create({ body: mpBody });

    console.log(preference)

    return NextResponse.json({
      init_point: preference.init_point,
      preference_id: preference.id,
    });

  } catch (err: any) {
    console.error("❌ Error MP:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
