import { requireRole } from "@/lib/auth-utils"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { MoreVertical, Eye, Package, ChevronLeft, ChevronRight } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import Link from "next/link"

async function getOrders() {
  return await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true, email: true }
      },
      address: {
        select: { city: true, state: true, country: true }
      },
      payment: {
        select: { status: true }
      },
      subOrders: {
        include: {
          store: {
            select: { name: true }
          },
          _count: {
            select: { items: true }
          }
        }
      },
      _count: {
        select: { subOrders: true }
      }
    },
  })
}

function formatPrice(priceCents: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
  }).format(priceCents)
}

function getStatusBadge(status: string) {
  const statusConfig = {
    PENDING: { color: 'bg-yellow-100 text-yellow-800', label: 'Pendiente' },
    PAID: { color: 'bg-blue-100 text-blue-800', label: 'Pagado' },
    PROCESSING: { color: 'bg-purple-100 text-purple-800', label: 'Procesando' },
    SHIPPED: { color: 'bg-indigo-100 text-indigo-800', label: 'Enviado' },
    DELIVERED: { color: 'bg-green-100 text-green-800', label: 'Entregado' },
    CANCELLED: { color: 'bg-red-100 text-red-800', label: 'Cancelado' }
  }
  
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING
  return (
    <span className={`px-2 py-1 rounded-full text-xs ${config.color}`}>
      {config.label}
    </span>
  )
}

function getPaymentStatus(paymentStatus: string | undefined) {
  if (!paymentStatus) return 'Pendiente'
  
  const statusConfig = {
    pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pendiente' },
    succeeded: { color: 'bg-green-100 text-green-800', label: 'Completado' },
    failed: { color: 'bg-red-100 text-red-800', label: 'Fallido' }
  }
  
  const config = statusConfig[paymentStatus as keyof typeof statusConfig] || statusConfig.pending
  return (
    <span className={`px-2 py-1 rounded-full text-xs ${config.color}`}>
      {config.label}
    </span>
  )
}

export default async function AdminOrdersPage() {
  await requireRole(["ADMIN"])

  const orders = await getOrders()

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Gestión de Pedidos</h2>
        </div>

        <Card>
          <CardContent className="px-4">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay pedidos registrados
                </h3>
                <p className="text-gray-500 mb-6">
                  Aún no hay pedidos realizados en la plataforma.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">ID</TableHead>
                        <TableHead className="text-center">Cliente</TableHead>
                        <TableHead className="text-center">Total</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-center">Pago</TableHead>
                        <TableHead className="text-center">Tiendas</TableHead>
                        <TableHead className="text-center">Ubicación</TableHead>
                        <TableHead className="text-center">Fecha</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="text-center font-medium">
                            #{order.id}
                          </TableCell>
                          <TableCell className="text-center text-sm">
                            <div>
                              <div className="font-medium">{order.user.name || 'Sin nombre'}</div>
                              <div className="text-gray-500 text-xs">{order.user.email}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-semibold">
                            {formatPrice(order.totalCents)}
                          </TableCell>
                          <TableCell className="text-center">
                            {getStatusBadge(order.status)}
                          </TableCell>
                          <TableCell className="text-center">
                            {getPaymentStatus(order.payment?.status)}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                              {order._count.subOrders} tienda{order._count.subOrders !== 1 ? 's' : ''}
                            </span>
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            {order.address ? (
                              <div>
                                <div>{order.address.city}</div>
                                <div className="text-xs">{order.address.state}</div>
                              </div>
                            ) : (
                              'Sin dirección'
                            )}
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            {new Date(order.createdAt).toLocaleDateString('es-AR')}
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-8 h-8 p-0">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/orders/${order.id}`}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    Ver Detalles
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Actualizar Estado
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Paginación */}
                {orders.length > 5 && (
                  <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      Mostrando 1-{Math.min(5, orders.length)} de {orders.length} pedido{orders.length === 1 ? '' : 's'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" disabled={true}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button size="sm" className="bg-primary text-white px-3 py-1 rounded-md text-sm font-medium">
                        1
                      </Button>
                      <Button variant="outline" size="sm" disabled={true}>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}