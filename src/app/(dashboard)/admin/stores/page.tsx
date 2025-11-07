import { requireRole } from "@/lib/auth-utils"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ExternalLink, MoreVertical, Plus, ChevronLeft, ChevronRight, Store, Eye, Pencil, Trash } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import Link from "next/link"

async function getStores() {
  return await prisma.store.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: { 
        select: { name: true, email: true } 
      },
      _count: {
        select: { products: true, storeOrders: true },
      },
    },
  })
}

export default async function AdminStoresPage() {
  await requireRole(["ADMIN"])

  const stores = await getStores()

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Gestión de Tiendas</h2>
        </div>

        <Card>
          <CardContent className="px-4">
            {stores.length === 0 ? (
              <div className="text-center py-12">
                <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay tiendas registradas
                </h3>
                <p className="text-gray-500 mb-6">
                  Aún no hay tiendas creadas en la plataforma.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Nombre</TableHead>
                        <TableHead className="text-center">Propietario</TableHead>
                        <TableHead className="text-center">Productos</TableHead>
                        <TableHead className="text-center">Pedidos</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stores.map((store) => (
                        <TableRow key={store.id}>
                          <TableCell className="text-center font-medium">
                            <div className="flex items-center justify-center gap-2">
                              {store.name}
                              <Button variant="ghost" size="sm" asChild>
                                <Link href={`/store/${store.slug}`} target="_blank">
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            {store.owner.name || store.owner.email}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                              {store._count.products} productos
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                              {store._count.storeOrders} pedidos
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-8 h-8 p-0">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ver
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash className="w-4 h-4 mr-2" />
                                  Eliminar
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Paginación - Similar a categories */}
                {stores.length > 5 && (
                  <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      Mostrando 1-{Math.min(5, stores.length)} de {stores.length} tienda{stores.length === 1 ? "" : "s"}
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