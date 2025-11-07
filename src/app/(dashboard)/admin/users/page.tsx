import { requireRole } from "@/lib/auth-utils"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { MoreVertical, User, ChevronLeft, ChevronRight, Eye, Pencil, Trash, Mail } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { UserRoleSelect } from "@/components/user-role-select"

async function getUsers() {
  return await prisma.user.findMany({
    include: {
      _count: {
        select: { 
          storesOwned: true, 
          orders: true 
        },
      },
    },
    orderBy: { id: "desc" }
  })
}

function getRoleBadge(role: string) {
  const roleConfig = {
    ADMIN: { color: 'bg-red-100 text-red-800', label: 'Administrador' },
    CUSTOMER_OWNER: { color: 'bg-blue-100 text-blue-800', label: 'Dueño de Tienda' }
  }
  
  const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.CUSTOMER_OWNER
  return (
    <span className={`px-2 py-1 rounded-full text-xs ${config.color}`}>
      {config.label}
    </span>
  )
}

export default async function AdminUsersPage() {
  await requireRole(["ADMIN"])

  const users = await getUsers()

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Gestión de Usuarios</h2>
        </div>

        <Card>
          <CardContent className="px-4">
            {users.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay usuarios registrados
                </h3>
                <p className="text-gray-500 mb-6">
                  Aún no hay usuarios en la plataforma.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Usuario</TableHead>
                        <TableHead className="text-center">Email</TableHead>
                        <TableHead className="text-center">Rol</TableHead>
                        <TableHead className="text-center">Tiendas</TableHead>
                        <TableHead className="text-center">Pedidos</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="text-center">
                            <div className="flex flex-col items-center">
                              <span className="font-medium">
                                {user.name || "Sin nombre"}
                              </span>
                              {user.emailVerified && (
                                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full mt-1">
                                  Verificado
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            <div className="flex items-center justify-center gap-1">
                              <Mail className="w-3 h-3" />
                              {user.email}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {getRoleBadge(user.role)}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                              {user._count.storesOwned} tienda{user._count.storesOwned !== 1 ? 's' : ''}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                              {user._count.orders} pedido{user._count.orders !== 1 ? 's' : ''}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <UserRoleSelect 
                                userId={user.id} 
                                currentRole={user.role} 
                              />
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="outline" className="w-8 h-8 p-0">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>
                                    <Eye className="w-4 h-4 mr-2" />
                                    Ver Detalles
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Editar
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="text-red-600">
                                    <Trash className="w-4 h-4 mr-2" />
                                    Eliminar
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Paginación */}
                {users.length > 5 && (
                  <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      Mostrando 1-{Math.min(5, users.length)} de {users.length} usuario{users.length === 1 ? '' : 's'}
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