import { prisma } from "@/lib/prisma"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import Link from "next/link"
import { FilterSidebar } from "@/components/FilterSidebar"

async function getProducts(searchParams: {
  category?: string
  q?: string
  store?: string
  priceMin?: string
  priceMax?: string
}) {
  const where: any = {
    isActive: true // Solo productos activos
  }

  if (searchParams.category) {
    where.category = { slug: searchParams.category }
  }

  if (searchParams.store) {
    where.store = { slug: searchParams.store }
  }

  if (searchParams.q) {
    where.OR = [
      { title: { contains: searchParams.q} },
      { description: { contains: searchParams.q} },
    ]
  }

  if (searchParams.priceMin || searchParams.priceMax) {
    where.priceCents = {}
    if (searchParams.priceMin) {
      where.priceCents.gte = parseInt(searchParams.priceMin) * 100
    }
    if (searchParams.priceMax) {
      where.priceCents.lte = parseInt(searchParams.priceMax) * 100
    }
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      store: { select: { name: true, slug: true } },
      category: true,
      variants: {
        where: {
          isActive: true // Solo variantes activas
        },
        orderBy: {
          priceCents: 'asc' // Ordenar por precio ascendente
        }
      }
    },
    orderBy: { createdAt: "desc" },
  })

  return products
}

async function getCategories() {
  return await prisma.category.findMany()
}

async function getStores() {
  return await prisma.store.findMany({
    select: { id: true, name: true, slug: true },
  })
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

// Función para calcular el precio mínimo de las variantes
function getLowestPrice(variants: any[]): number {
  if (!variants || variants.length === 0) return 0
  
  const prices = variants.map(v => v.priceCents)
  return Math.min(...prices)
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string
    q?: string
    store?: string
    priceMin?: string
    priceMax?: string
  }>
}) {
  const params = await searchParams
  const [products, categories, stores] = await Promise.all([
    getProducts(params),
    getCategories(),
    getStores(),
  ])

  return (
    <>
      <main className="py-8 px-8">
        <div className="flex flex-col md:flex-row gap-15">
          {/* Sidebar */}
          <aside className="w-full md:w-64">
            <FilterSidebar
              categories={categories}
              stores={stores}
              currentParams={params}
            />
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">
                {params.q ? `Resultados para "${params.q}"` : "Todos los Productos"}
              </h1>
              <p className="text-muted-foreground">
                {products.length} {products.length === 1 ? "producto" : "productos"} encontrados
              </p>
            </div>

            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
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
                    storeName={product.store.name}
                    storeSlug={product.store.slug}
                    variants={product.variants}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">No se encontraron productos.</p>
                <Link href="/products" className="text-blue-500 hover:text-blue-700 mt-2 inline-block">
                  Ver todos los productos
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}