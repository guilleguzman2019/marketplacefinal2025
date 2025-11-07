import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface PageProps {
  params: Promise<{ slug: string }>
}

// Función para obtener la tienda y sus productos
async function getStore(slug: string) {
  return await prisma.store.findUnique({
    where: { slug },
    include: {
      products: {
        include: {
          category: true,
          store: {
            select: {
              name: true,
              slug: true
            }
          },
          variants: {
            where: {
              isActive: true // Solo variantes activas
            },
            orderBy: {
              priceCents: 'asc' // Ordenar por precio ascendente para fácil acceso al más bajo
            }
          }
        },
        where: {
          isActive: true // Solo productos activos
        },
        orderBy: { createdAt: "desc" },
      },
    },
  })
}

// Función para calcular el precio mínimo de las variantes
function getLowestPrice(variants: any[]): number {
  if (!variants || variants.length === 0) return 0
  
  const prices = variants.map(v => v.priceCents)
  return Math.min(...prices)
}

// Función para obtener la primera imagen del producto
function getProductImage(product: any): string {
  // Si imagesJson es un array, toma la primera imagen
  if (Array.isArray(product.imagesJson) && product.imagesJson.length > 0) {
    return product.imagesJson[0]
  }
  
  // Si imagesJson es un string, úsalo directamente
  if (typeof product.imagesJson === 'string') {
    return product.imagesJson
  }
  
  // Si no hay imágenes en imagesJson, usa el campo image
  return product.image || '/placeholder-product.jpg'
}


export default async function StorePage({ params }: StorePageProps) {

  const [store] = await Promise.all([
    getStore(params.slug)
  ])

  if (!store) return notFound()

  return (
    <>
      <main className="py-8 px-6 max-w-6xl mx-auto">
        {/* Info de la tienda */}
        <div className="flex items-center gap-6 mb-10">
          {store.logo ? (
            <img
              src={store.logo}
              alt={store.name}
              width={80}
              height={80}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-sm text-gray-500">
              Sin logo
            </div>
          )}

          <div>
            <h1 className="text-3xl font-bold">{store.name}</h1>
            {store.description && (
              <p className="text-muted-foreground">{store.description}</p>
            )}
            <p className="text-sm text-muted-foreground mt-2">
              {store.products.length} {store.products.length === 1 ? 'producto' : 'productos'} disponible{store.products.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Lista de productos */}
        {store.products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {store.products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                slug={product.slug}
                priceCents={product.priceCents}
                lowestPriceCents={getLowestPrice(product.variants)}
                currency={product.currency}
                inStock={product.inStock}
                imageUrl={getProductImage(product)}
                storeName={store.name} // Usar el nombre de la tienda desde el store principal
                storeSlug={store.slug} // Usar el slug de la tienda desde el store principal
                variants={product.variants}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Esta tienda aún no tiene productos.
            </p>
            <Button variant="link" asChild className="mt-4">
              <Link href="/products">Ver todos los productos</Link>
            </Button>
          </div>
        )}
      </main>
    </>
  )
}