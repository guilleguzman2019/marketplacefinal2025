"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Variant {
  id: number
  name: string
  priceCents: number
  inStock: number
  isActive: boolean
  color?: string
  size?: string
  attributes?: Record<string, string>
  images?: string[]
}

interface ProductCardProps {
  id: number
  title: string
  slug: string
  priceCents: number
  lowestPriceCents?: number
  currency: string
  inStock: number
  imageUrl?: string
  storeName: string
  storeSlug: string
  variants: Variant[]
}

export function ProductCard({
  id,
  title,
  slug,
  priceCents,
  lowestPriceCents,
  currency,
  inStock,
  imageUrl,
  storeName,
  storeSlug,
  variants
}: ProductCardProps) {
  const activeVariants = variants?.filter(v => v.isActive) || []
  const hasVariants = activeVariants.length > 0

  const [showVariants, setShowVariants] = useState(false)

  const displayPriceCents =
    lowestPriceCents && lowestPriceCents > 0 ? lowestPriceCents : priceCents
  const hasMultiplePrices =
    hasVariants && activeVariants.some(v => v.priceCents !== displayPriceCents)

  const price = displayPriceCents.toFixed(2)

  const getVariantText = (variant: Variant): string => {
    if (variant.attributes) {
      const values = Object.values(variant.attributes)
      if (values.length > 0) {
        return values.join(" / ")
      }
    }
    return variant.name || "Opción"
  }

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-lg !py-0 h-full flex flex-col">
      <div
        className="relative aspect-square overflow-hidden bg-muted"
        onMouseEnter={() => setShowVariants(true)}
        onMouseLeave={() => setShowVariants(false)}
      >
        <Link href={`/products/${slug}`}>
          {imageUrl ? (
            <img
                src={imageUrl}
                alt={title}
                className="object-cover w-full h-full transition-transform hover:scale-105"
              />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
        </Link>

        {inStock === 0 && (
          <Badge variant="destructive" className="absolute top-2 right-2">
            Sin stock
          </Badge>
        )}

        {/* Variantes mostradas sobre la imagen al hacer hover */}
        {hasVariants && (
          <div
            className={`absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity duration-300 ${
              showVariants ? "opacity-100 visible" : "opacity-0 invisible"
            }`}
          >
            <div className="flex flex-wrap gap-2 justify-center">
              {activeVariants.slice(0, 6).map((variant) => (
                <div
                  key={variant.id}
                  className="px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-all hover:opacity-80 border border-gray-200 bg-white shadow-sm"
                  title={`${getVariantText(variant)} - $${variant.priceCents.toFixed(2)}`}
                >
                  {getVariantText(variant)}
                </div>
              ))}
              {activeVariants.length > 6 && (
                <div className="px-3 py-2 rounded-lg bg-gray-100 border border-gray-300 text-xs font-medium text-gray-600">
                  +{activeVariants.length - 6}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <CardContent className="py-3 px-4 flex-1 flex flex-col">
        <Link href={`/products/${slug}`} className="hover:underline mb-1">
          <h3 className="font-semibold text-lg line-clamp-2 text-balance">
            {title}
          </h3>
        </Link>

        <Link
          href={`/store/${storeSlug}`}
          className="text-sm text-muted-foreground hover:underline mb-3"
        >
          {storeName}
        </Link>
      </CardContent>

      <CardFooter className="py-3 px-4 pt-0 border-t">
        <div className="flex flex-col w-full">
          {hasMultiplePrices ? (
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-muted-foreground">Desde</span>
              <p className="text-xl font-bold text-primary">
                ${price}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  {currency}
                </span>
              </p>
            </div>
          ) : (
            <p className="text-xl font-bold text-primary">
              ${price}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                {currency}
              </span>
            </p>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
