"use client"

import { useEffect, useState } from "react"
import { useParams, notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"

// Componentes
import { Header } from "@/components/header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { ReviewForm } from "@/components/review-form"

import LoadingScreen from "@/components/LoadingScreen";


// Íconos
import { Store, Star } from "lucide-react"

// Utilidades
import { fetchProductBySlug } from "@/app/actions/product/product"

export default function ProductPageClient() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [imageView, setImageView] = useState<string | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<any>(null)

  useEffect(() => {
    if (!slug) return

    const loadProduct = async () => {
      try {
        const data = await fetchProductBySlug(slug)
        if (!data) return notFound()
        setProduct(data)

        console.log(data);

        // Si el producto tiene variantes, seleccionar la primera variante activa
        if (data.variants && data.variants.length > 0) {
          const firstActiveVariant = data.variants.find((variant: any) => variant.isActive) || data.variants[0]
          setSelectedVariant(firstActiveVariant)
          
          // Usar imágenes de la primera variante
          if (firstActiveVariant.images && firstActiveVariant.images.length > 0) {
            setImageView(firstActiveVariant.images[0])
          }
        } else {
          // Si no hay variantes, usar imágenes del producto principal
          if (Array.isArray(data.imagesJson) && data.imagesJson.length > 0) {
            setImageView(data.imagesJson[0])
          } else if (data.image) {
            setImageView(data.image)
          }
        }
      } catch (error) {
        console.error("Error loading product:", error)
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [slug])

  // Función para manejar la selección de variante
  const handleVariantSelect = (variant: any) => {
    setSelectedVariant(variant)
    
    // Cambiar las imágenes a las de la variante
    if (variant.images && variant.images.length > 0) {
      setImageView(variant.images[0])
    }
  }

  // Obtener el precio actual (si hay variantes, usar la variante seleccionada, sino producto principal)
  const getCurrentPrice = () => {
    if (product?.variants && product.variants.length > 0) {
      return selectedVariant?.priceCents || product.priceCents
    }
    return product?.priceCents || 0
  }

  // Obtener el stock actual (si hay variantes, usar la variante seleccionada, sino producto principal)
  const getCurrentStock = () => {
    if (product?.variants && product.variants.length > 0) {
      return selectedVariant?.inStock || 0
    }
    return product?.inStock || 0
  }

  // Obtener las imágenes actuales (si hay variantes, usar la variante seleccionada, sino producto principal)
  const getCurrentImages = () => {
    if (product?.variants && product.variants.length > 0 && selectedVariant) {
      return selectedVariant.images || []
    }
    return product?.imagesJson || []
  }

  // Verificar si el producto tiene variantes activas
  const hasActiveVariants = () => {
    return product?.variants && product.variants.some((variant: any) => variant.isActive)
  }

  if (loading) {
    return (
      <main className="container py-5 text-center text-muted-foreground">
        <LoadingScreen />
      </main>
    )
  }

  if (!product) notFound()

  const price = getCurrentPrice().toFixed(2)
  const currentStock = getCurrentStock()
  const currentImages = getCurrentImages()
  const averageRating =
    product.reviews.length > 0
      ? product.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / product.reviews.length
      : 0

  const renderStars = (rating: number, size = 5, className = "h-5 w-5") =>
    Array.from({ length: size }, (_, i) => (
      <Star
        key={i}
        className={`${className} ${i < rating ? "fill-primary text-primary" : "text-muted-foreground"}`}
      />
    ))

  return (
    <>
      <main className="container py-8 px-3 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-12 gap-8 mb-12">
          {/* Product Images */}
          <div className="md:col-span-6 flex flex-col md:flex-row gap-3">
            {/* Miniaturas */}
            <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible px-1">
              {currentImages.length > 0 ? (
                currentImages.map((img: string, index: number) => (
                  <div
                    key={index}
                    onClick={() => setImageView(img)}
                    className={`relative aspect-square min-w-16 md:min-w-20 overflow-hidden rounded-lg bg-muted flex-shrink-0 cursor-pointer transition-opacity ${
                      imageView === img ? "" : "hover:opacity-80"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.title} ${index + 1}`}
                      className="object-cover w-17 h-17"
                    />
                  </div>
                ))
              ) : (
                <div className="relative aspect-square min-w-16 md:min-w-20 overflow-hidden rounded-lg bg-muted flex-shrink-0" />
              )}
            </div>

            {/* Imagen principal */}
            <div className="flex-1 relative aspect-square overflow-hidden rounded-lg bg-muted">
              {imageView ? (
                <img
                  src={imageView}
                  alt={product.title}
                  className="object-contain w-full h-full"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  No image available
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="md:col-span-6 space-y-6 p-3">
            <div>
              <h1 className="text-3xl font-bold mb-2 text-balance">{product.title}</h1>
              <Link
                href={`/store/${product.store.slug}`}
                className="text-muted-foreground hover:text-primary flex items-center gap-2"
              >
                <Store className="h-4 w-4" />
                {product.store.name}
              </Link>
            </div>

            {product.reviews.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex">{renderStars(Math.round(averageRating))}</div>
                <span className="text-sm text-muted-foreground">
                  {averageRating.toFixed(1)} ({product.reviews.length} reviews)
                </span>
              </div>
            )}

            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-primary">${price}</span>
              <span className="text-muted-foreground">{product.currency}</span>
              {selectedVariant && selectedVariant.priceCents && selectedVariant.priceCents !== product.priceCents && (
                <span className="text-sm text-gray-500 line-through">
                  
                </span>
              )}
            </div>

            {product.category && <Badge variant="secondary">{product.category.name}</Badge>}

            {/* Variantes del Producto */}
            {hasActiveVariants() && (
              <div className="space-y-3">
                <h3 className="font-semibold">Opciones disponibles:</h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants
                    .filter((variant: any) => variant.isActive)
                    .map((variant: any) => (
                      <div
                        key={variant.id}
                        onClick={() => handleVariantSelect(variant)}
                        className={`relative cursor-pointer border-2 rounded-lg p-3 transition-all ${
                          selectedVariant?.id === variant.id
                            ? "border-primary bg-primary/10"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {/* Imagen de la variante */}
                        {variant.images && variant.images.length > 0 && (
                          <div className="w-16 h-16 relative mb-2">
                            <img
                              src={variant.images[0]}
                              alt={variant.name || "Variante"}
                              className="object-cover rounded w-full h-full"
                            />
                          </div>
                        )}
                        
                        {/* Mostrar atributos */}
                        {variant.attributes && (
                          <div className="text-xs text-gray-600">
                            {Object.entries(variant.attributes).map(([key, value]) => (
                              <div key={key}>
                                <span className="font-medium">{key}:</span> {value as string}
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Precio diferente */}
                        {variant.priceCents && variant.priceCents !== product.priceCents && (
                          <div className="text-xs font-semibold text-green-600 mt-1">
                            ${(variant.priceCents).toFixed(2)}
                          </div>
                        )}
                        
                        {/* Stock */}
                        <div className="text-xs text-gray-500 mt-1">
                          Stock: {variant.inStock}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            <div className="flex flex-col gap-2">
              {currentStock > 0 ? (
                <>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    In Stock ({currentStock} available)
                  </Badge>
                  <AddToCartButton 
                    product={product.id} 
                    variantId={selectedVariant?.id} 
                  />
                </>
              ) : (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>

            {product.reviews.length > 0 ? (
              <div className="space-y-6 mb-8">
                {product.reviews.map((review: any) => (
                  <div key={review.id} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex">{renderStars(review.rating, 5, "h-4 w-4")}</div>
                      <span className="font-medium">{review.user?.name}</span>
                    </div>
                    {review.comment && (
                      <p className="text-muted-foreground">{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground mb-8">Aún no hay reseñas. ¡Sé el primero en opinar!</p>
            )}

            <ReviewForm productId={Number(product.id)} />
          </CardContent>
        </Card>
      </main>
    </>
  )
}