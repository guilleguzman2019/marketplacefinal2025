import { requireAuth } from "@/lib/auth-utils"
import { prisma } from "@/lib/prisma"
import { DashboardLayout } from "@/components/dashboard-layout"
import Link from "next/link"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Package, Star, ArrowRight, Store, ShoppingBag } from "lucide-react"

export default async function CustomerOverviewPage() {
  const user = await requireAuth(["CUSTOMER_OWNER"])

  // Datos básicos que siempre necesitamos - tomamos solo 1 de cada
  const [orders, reviews, addresses, stores] = await Promise.all([
    prisma.order.findMany({
      where: { userId: Number(user.id) },
      take: 1, // Solo la primera orden
      orderBy: { createdAt: "desc" },
      include: {
        subOrders: {
          include: {
            store: true,
            items: {
              include: {
                product: {
                  select: {
                    title: true,
                    imagesJson: true
                  }
                }
              }
            }
          }
        },
        payment: true,
        address: true
      }
    }),
    prisma.review.findMany({
      where: { userId: Number(user.id) },
      take: 1, // Solo la primera reseña
      orderBy: { createdAt: "desc" },
      include: { 
        product: {
          include: {
            store: {
              select: {
                name: true
              }
            }
          }
        }
      },
    }),
    prisma.address.findMany({
      where: { userId: Number(user.id) },
      take: 1, // Solo la primera dirección (por defecto)
      orderBy: { isDefault: "desc" }
    }),
    prisma.store.findMany({
      where: { ownerId: Number(user.id) },
      take: 1, // Solo la primera tienda
      include: {
        _count: {
          select: {
            products: true,
            storeOrders: true
          }
        }
      }
    })
  ])

  // Solo cargar primer producto si el usuario tiene tiendas
  const products = stores.length > 0 ? await prisma.product.findMany({
    where: {
      store: {
        ownerId: Number(user.id)
      }
    },
    take: 1, // Solo el primer producto
    orderBy: { createdAt: "desc" },
    include: {
      store: {
        select: {
          name: true
        }
      },
      category: {
        select: {
          name: true
        }
      }
    }
  }) : []

  // Contadores
  const [totalOrders, totalReviews, totalProducts, totalShops] = await Promise.all([
    prisma.order.count({
      where: { userId: Number(user.id) }
    }),
    prisma.review.count({
      where: { userId: Number(user.id) }
    }),
    stores.length > 0 ? prisma.product.count({
      where: {
        store: {
          ownerId: Number(user.id)
        }
      }
    }) : 0,
    prisma.store.count({
      where: { ownerId: Number(user.id) }
    })
  ])

  const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0]
  const hasStores = stores.length > 0
  const hasOrders = orders.length > 0
  const hasReviews = reviews.length > 0
  const hasProducts = products.length > 0

  const getOrderStatusColor = (status: string) => {
    const colors = {
      PENDING: "bg-yellow-100 text-yellow-800",
      PAID: "bg-blue-100 text-blue-800",
      PROCESSING: "bg-purple-100 text-purple-800",
      SHIPPED: "bg-orange-100 text-orange-800",
      DELIVERED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800"
    }
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(cents)
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getProductStatus = (product: any) => {
    if (!product.isActive) return { text: "Inactivo", color: "bg-red-100 text-red-800" }
    if (product.inStock === 0) return { text: "Sin stock", color: "bg-orange-100 text-orange-800" }
    if (product.inStock <= 10) return { text: "Stock bajo", color: "bg-yellow-100 text-yellow-800" }
    return { text: "Activo", color: "bg-green-100 text-green-800" }
  }

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="space-y-6 px-6 py-3">
        {/* Header de bienvenida */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-4">
          <div>
            <h1 className="text-3xl font-bold">
              ¡Hola, {user.name?.split(" ")[0] || "Usuario"}!
            </h1>
            <p className="text-gray-600 mt-1">
              Resumen de tu actividad en la plataforma
            </p>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-2xl">{totalOrders}</div>
              <div className="text-gray-500">Órdenes</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-2xl">{totalReviews}</div>
              <div className="text-gray-500">Reseñas</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-2xl">{addresses.length}</div>
              <div className="text-gray-500">Direcciones</div>
            </div>
            {hasStores && (
              <>
                <div className="text-center">
                  <div className="font-semibold text-2xl">{totalProducts}</div>
                  <div className="text-gray-500">Productos</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-2xl">{totalShops}</div>
                  <div className="text-gray-500">Tiendas</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Grid de tres columnas - una al lado de la otra */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Órdenes recientes */}
          <Card className="lg:col-span-1">
            <CardHeader className="flex flex-col justify-between items-start pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5" />
                Tus Compra
              </CardTitle>
              {hasOrders && (
                <Link 
                  href="/dashboard/orders" 
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  Ver todas ({totalOrders}) <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </CardHeader>
            <CardContent>
              {!hasOrders ? (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm mb-4">
                    No has realizado ninguna orden aún.
                  </p>
                  <Link 
                    href="/" 
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Comenzar a comprar
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-3 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium">Orden #{order.id}</p>
                          <p className="text-xs text-gray-500">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <Badge className={getOrderStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-semibold">
                            {formatPrice(order.totalCents)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.subOrders.reduce((total, subOrder) => 
                              total + subOrder.items.length, 0
                            )} producto(s)
                          </p>
                        </div>
                        <div className="flex -space-x-2">
                          {order.subOrders.slice(0, 3).map((subOrder, index) => (
                            <div 
                              key={subOrder.id}
                              className="w-6 h-6 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium"
                              title={subOrder.store.name}
                            >
                              {subOrder.store.name.charAt(0)}
                            </div>
                          ))}
                          {order.subOrders.length > 3 && (
                            <div className="w-6 h-6 bg-gray-100 rounded-full border-2 border-white flex items-center justify-center text-xs text-gray-600">
                              +{order.subOrders.length - 3}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dirección principal */}
          <Card className="lg:col-span-1">
            <CardHeader className="flex flex-col justify-between items-start pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Dirección principal
              </CardTitle>
              <Link 
                href="/dashboard/addresses" 
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                Gestionar <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {defaultAddress ? (
                <div className="space-y-3">
                  <div className="bg-blue-50 rounded-lg p-3">
                    {defaultAddress.isDefault && (
                      <Badge className="bg-blue-100 text-blue-800 text-xs mb-2">
                        Predeterminada
                      </Badge>
                    )}
                    <p className="font-medium text-sm">{defaultAddress.fullName}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {defaultAddress.street}
                    </p>
                    <p className="text-sm text-gray-600">
                      {defaultAddress.city}, {defaultAddress.state}
                    </p>
                    <p className="text-sm text-gray-600">
                      {defaultAddress.postalCode}, {defaultAddress.country}
                    </p>
                    {defaultAddress.phone && (
                      <p className="text-sm text-gray-600 mt-1">
                        📞 {defaultAddress.phone}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    Tienes {addresses.length} dirección{addresses.length !== 1 ? 'es' : ''} en total
                  </p>
                </div>
              ) : (
                <div className="text-center py-6">
                  <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm mb-4">
                    No tienes direcciones guardadas.
                  </p>
                  <Link 
                    href="/dashboard/addresses" 
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Agregar dirección
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reseñas recientes */}
          <Card className="lg:col-span-1">
            <CardHeader className="flex flex-col justify-between items-start pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Star className="w-5 h-5" />
                Tus Reseña
              </CardTitle>
              {hasReviews && (
                <Link 
                  href="/dashboard/reviews" 
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  Ver todas ({totalReviews}) <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </CardHeader>
            <CardContent>
              {!hasReviews ? (
                <div className="text-center py-8">
                  <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">
                    No has dejado reseñas aún.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((review) => (
                    <div key={review.id} className="border rounded-lg p-3 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-sm line-clamp-1">
                          {review.product.title}
                        </p>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-medium">{review.rating}</span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {review.comment}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        {review.product.store.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sección de vendedor - solo si tiene tiendas */}
        {hasStores && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tiendas */}
            <Card>
              <CardHeader className="flex flex-col justify-between items-start pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  Tus Tienda
                </CardTitle>
                <Link 
                  href="/dashboard/stores" 
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  Gestionar tiendas ({totalShops}) <ArrowRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stores.map((store) => (
                    <div key={store.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3 mb-3">
                        {store.logo ? (
                          <img 
                            src={store.logo} 
                            alt={store.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium">
                            {store.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{store.name}</p>
                          <p className="text-xs text-gray-500">{store.slug}</p>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {store._count.products} productos
                        </span>
                        <span className="text-gray-600">
                          {store._count.storeOrders} órdenes
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Productos recientes */}
            <Card>
              <CardHeader className="flex flex-col justify-between items-start pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  Tus Producto
                </CardTitle>
                {hasProducts && (
                  <Link 
                    href="/dashboard/products" 
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    Ver todos ({totalProducts}) <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </CardHeader>
              <CardContent>
                {!hasProducts ? (
                  <div className="text-center py-8">
                    <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm mb-4">
                      No tienes productos aún.
                    </p>
                    <Link 
                      href="/dashboard/products" 
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Crear primer producto
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {products.map((product) => {
                      const status = getProductStatus(product)
                      return (
                        <div key={product.id} className="border rounded-lg p-3 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <img 
                              src={product.imagesJson[0]} 
                              alt={product.title}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-1">
                                <p className="font-medium text-sm line-clamp-1">
                                  {product.title}
                                </p>
                                <Badge className={`text-xs ${status.color}`}>
                                  {status.text}
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-500 mb-1">
                                {product.store.name}
                              </p>
                              {product.category && (
                                <p className="text-xs text-gray-500 mb-2">
                                  {product.category.name}
                                </p>
                              )}
                              <div className="flex justify-between items-center">
                                <p className="text-sm font-semibold">
                                  {formatPrice(product.priceCents)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Stock: {product.inStock}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Mensaje si no tiene tiendas */}
        {!hasStores && (
          <Card>
            <CardContent className="text-center py-12">
              <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                ¿Querés vender productos?
              </h3>
              <p className="text-gray-500 max-w-md mx-auto mb-4">
                Creá tu primera tienda y comenzá a vender productos en nuestra plataforma.
              </p>
              <Link 
                href="/dashboard/stores" 
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Crear mi primera tienda
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}