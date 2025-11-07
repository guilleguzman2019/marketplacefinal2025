// components/add-to-cart-button.tsx
"use client"

import { useState, startTransition } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useCartStore } from "@/store/useCartStore"

interface AddToCartButtonProps {
  product: number; // ID del producto
  variantId?: number; // ID opcional de la variante
}

export function AddToCartButton({ product, variantId }: AddToCartButtonProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  const { addItem, loading } = useCartStore()

  const handleAddToCart = async () => {
    if (!session) {
      router.push("/login")
      return
    }

    try {
      await addItem(product, variantId, 1)

      toast({
        title: "Agregado al carrito",
        description: variantId ? "La variante fue agregada correctamente." : "El producto fue agregado correctamente.",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo agregar el producto al carrito.",
        variant: "destructive",
      })
    }
  }

  return (
    <Button
      onClick={() => startTransition(handleAddToCart)}
      disabled={loading}
      size="md"
      className="py-2 w-[55%] md:w-[35%] mt-1 bg-yellow-400"
    >
      <ShoppingCart className="mr-2 h-5 w-5" />
      {loading ? "Agregando..." : "Agregar al carrito"}
    </Button>
  )
}