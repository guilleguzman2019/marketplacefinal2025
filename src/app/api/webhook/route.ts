import { NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { markOrderAsPaid } from "@/lib/orders";

// Configurar el SDK con tu token
const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Webhook recibido:", body);

    // Verificamos que sea un evento de pago
    if (body.type === "payment" && body.data?.id) {
      const paymentId = body.data.id;

      const payment = await new Payment(client).get({ id: paymentId });
      console.log("🔍 Datos del pago:", payment);

      // Acá podrías actualizar tu base de datos según el estado del pago
      // Ejemplo:
      if (payment.status === "approved") {
       await markOrderAsPaid(payment.metadata.order_id);
      }

      return NextResponse.json({ received: true }, { status: 200 });
    }

    return NextResponse.json({ ignored: true }, { status: 200 });
  } catch (error) {
    console.error("❌ Error en webhook:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

