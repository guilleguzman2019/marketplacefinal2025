"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Trash2, Minus, Plus } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { useCartStore } from "@/store/useCartStore"

interface CartItem {
  id: number
  quantity: number
  product: {
    id: number
    title: string
    slug: string
    priceCents: number
    currency: string
    inStock: number
    images: { url: string }[]
    store: { name: string; slug: string }
  }
}

export function CartItems({ items }: { items: CartItem[] }) {
  const router = useRouter()
  const { toast } = useToast()
  const { updateItemQuantity, removeItem, loading } = useCartStore()
  const [loadingItems, setLoadingItems] = useState<Set<number>>(new Set())

  const handleUpdateQuantity = async (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return
    setLoadingItems((prev) => new Set(prev).add(itemId))

    try {
      await updateItemQuantity(itemId, newQuantity)
      router.refresh()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update quantity",
        variant: "destructive",
      })
    } finally {
      setLoadingItems((prev) => {
        const next = new Set(prev)
        next.delete(itemId)
        return next
      })
    }
  }

  const handleRemoveItem = async (itemId: number) => {
    setLoadingItems((prev) => new Set(prev).add(itemId))

    try {
      await removeItem(itemId)
      toast({
        title: "Removed from cart",
        description: "Item has been removed from your cart",
      })
      router.refresh()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove item",
        variant: "destructive",
      })
    } finally {
      setLoadingItems((prev) => {
        const next = new Set(prev)
        next.delete(itemId)
        return next
      })
    }
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const price = (item.product.priceCents / 100).toFixed(2)
        const subtotal = ((item.product.priceCents * item.quantity) / 100).toFixed(2)
        const isLoading = loadingItems.has(item.id)

        return (
          <div key={item.id} className="border-none">
  <div className="p-4">
    <div className="flex gap-2">
      {/* Imagen del producto */}
      <Link
        href={`/products/${item.product.slug}`}
        className="relative h-24 w-24 flex-shrink-0"
      >
        <img
          src={item.product.image || "/placeholder.svg"}
          alt={item.product.title}
          className="object-cover rounded w-full h-full"
        />
      </Link>

      {/* Información y controles */}
      <div className="flex-1 flex gap-6 justify-between space-y-1">
        {/* Detalles del producto */}
        <div>
          <Link
            href={`/products/${item.product.slug}`}
            className="font-semibold hover:underline"
          >
            {item.product.title}
          </Link>
          <p className="text-sm text-muted-foreground">
            Sold by{" "}
            <Link
              href={`/stores/${item.product.store.slug}`}
              className="hover:underline"
            >
              {item.product.store.name}
            </Link>
          </p>
        </div>

        {/* Controles de cantidad y subtotal */}
        <div className="flex flex-col items-center justify-center gap-2">
          {/* Controles de cantidad */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
              disabled={isLoading || item.quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>

            <Input
              type="number"
              min="1"
              max={item.product.inStock}
              value={item.quantity}
              onChange={(e) => {
                const val = Number.parseInt(e.target.value)
                if (val > 0 && val <= item.product.inStock) {
                  handleUpdateQuantity(item.id, val)
                }
              }}
              className="h-8 w-16 text-center"
              disabled={isLoading}
            />

            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
              disabled={isLoading || item.quantity >= item.product.inStock}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Subtotal y botón de eliminar */}
          <div className="flex items-center gap-2">
            <p className="font-semibold text-lg">${subtotal}</p>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleRemoveItem(item.id)}
              disabled={isLoading}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

      </div>
    </div>
  </div>
</div>
        )
      })}
    </div>
  )
}
