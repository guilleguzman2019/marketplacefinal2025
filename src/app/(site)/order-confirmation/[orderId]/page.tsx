import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Package, MapPin, CreditCard, Truck } from "lucide-react"
import Link from "next/link"

async function getOrder(orderId: number, userId: number) {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      subOrders: {
        include: {
          items: {
            include: {
              product: {
                include: {
                  store: { select: { name: true, slug: true } },
                },
              },
            },
          },
          store: { select: { name: true, slug: true } },
          shippingMethod: true,
        },
      },
      address: true,
      payment: true,
    },
  })
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/login")

  const orderId = parseInt(params.orderId)
  const userId = parseInt(session.user.id)
  const order = await getOrder(orderId, userId)
  if (!order) redirect("/")

  const formatPrice = (cents: number) => cents.toFixed(2)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "PAID":
        return "bg-green-100 text-green-800"
      case "PROCESSING":
        return "bg-blue-100 text-blue-800"
      case "SHIPPED":
        return "bg-purple-100 text-purple-800"
      case "DELIVERED":
        return "bg-green-100 text-green-800"
      case "CANCELLED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <>
      <main className="max-w-6xl mx-auto py-8 px-4">
        {/* Encabezado */}
        <div className="text-center mb-10">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ¡Pedido Confirmado!
          </h1>
          <p className="text-gray-600">
            Tu pedido #{order.id} ha sido procesado exitosamente
          </p>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-4 justify-center mb-5">
          <Button asChild>
            <Link href="/products">Seguir Comprando</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/customer/buys">Ver Mis Pedidos</Link>
          </Button>
        </div>

        {/* Grid principal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Columna Izquierda */}
          <div className="space-y-6">
            {/* Resumen del Pedido */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Resumen del Pedido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">Número de Pedido:</span>
                    <span className="font-mono">#{order.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Fecha:</span>
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("es-ES")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Estado:</span>
                    <Badge className={getStatusColor(order.status)}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dirección de Envío */}
            {order.address && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Dirección de Envío
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <p className="font-medium">{order.address.fullName}</p>
                    <p>{order.address.street}</p>
                    <p>
                      {order.address.city}, {order.address.state}{" "}
                      {order.address.postalCode}
                    </p>
                    <p>{order.address.country}</p>
                    {order.address.phone && (
                      <p className="text-sm text-gray-600">
                        Tel: {order.address.phone}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Información de Pago */}
            {order.payment && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Información de Pago
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Proveedor:</span>
                      <span className="capitalize">
                        {order.payment.provider}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estado:</span>
                      <Badge
                        className={
                          order.payment.status === "succeeded"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {order.payment.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Monto:</span>
                      <span>
                        ${formatPrice(order.payment.amountCents)}{" "}
                        {order.currency}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Columna Derecha - Productos */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Productos del Pedido</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {order.subOrders.map((subOrder) => (
                    <div
                      key={subOrder.id}
                      className="border rounded-lg p-4 bg-gray-50"
                    >
                      {/* Header de la tienda */}
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-lg">
                          {subOrder.store.name}
                        </h3>
                      </div>

                      {/* Productos */}
                      <div className="space-y-3 mb-4">
                        {subOrder.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0"
                          >
                            <div className="flex-1">
                              <p className="font-medium">{item.title}</p>
                              <p className="text-sm text-gray-600">
                                Cantidad: {item.quantity} × $
                                {formatPrice(item.priceCents)}
                              </p>
                            </div>
                            <p className="font-semibold">
                              ${formatPrice(item.priceCents * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Desglose de precios */}
                      <div className="border-t border-gray-300 pt-3 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal:</span>
                          <span>${formatPrice(subOrder.subtotalCents)}</span>
                        </div>

                        {subOrder.shippingPriceCents &&
                          subOrder.shippingPriceCents > 0 && (
                            <div className="flex justify-between text-sm">
                              <div>
                                <span className="flex items-center gap-1">
                                  <Truck className="h-3 w-3" />
                                  Envío:
                                </span>
                                {subOrder.shippingMethod && (
                                  <p className="text-gray-600 capitalize">
                                    {subOrder.shippingMethod.type
                                      .toLowerCase()
                                      .replace("_", " ")}
                                  </p>
                                )}
                              </div>
                              <span>
                                ${formatPrice(subOrder.shippingPriceCents)}
                              </span>
                            </div>
                          )}

                        {subOrder.shippingPriceCents === 0 && (
                          <div className="flex justify-between text-sm text-green-600">
                            <span className="flex items-center gap-1">
                              <Truck className="h-3 w-3" />
                              Envío:
                            </span>
                            <span>Gratis</span>
                          </div>
                        )}

                        <div className="flex justify-between font-bold border-t border-gray-300 pt-2">
                          <span>Total:</span>
                          <span>${formatPrice(subOrder.totalCents)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total general */}
                <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total:</span>
                    <span>
                      ${formatPrice(order.totalCents)} {order.currency}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  )
}
