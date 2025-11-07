"use client"

import { useState, useEffect } from "react"
import { Trash2, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getShippingOptions } from "@/app/actions/cart/shipping"
import { useAuthStore } from "@/store/useAuthStore"
import { useCartStore } from "@/store/useCartStore"
import { useToast } from "@/hooks/use-toast"

interface StoreSectionProps {
  storeId: string;
  items: any[];
  selected: string | null;
  onSelect: (storeId: string, methodZoneId: string) => void;
  recalculateTotals: () => void;
  getItemPrice: (item: any) => number;
  getItemStock: (item: any) => number;
  getItemImage: (item: any) => string;
}

export default function StoreSection({ 
  storeId, 
  items, 
  selected, 
  onSelect, 
  recalculateTotals,
  getItemPrice,
  getItemStock,
  getItemImage 
}: StoreSectionProps) {
  const [shippingOptions, setShippingOptions] = useState([])
  const [loadingItems, setLoadingItems] = useState<Set<number>>(new Set())
  const user = useAuthStore(state => state.user)
  const { toast } = useToast()
  const { updateItemQuantity, removeItem } = useCartStore()

  const shippingLabels: Record<string, string> = {
    PICKUP: "Retiro en tienda",
    FREE: "Envío gratuito",
    FLAT_RATE: "Tarifa plana",
    CORREO_ARG: "Correo Argentino",
    OCA: "OCA",
  }

  useEffect(() => {
    getShippingOptions(storeId, user?.province).then(setShippingOptions)
  }, [storeId, user?.province])

  console.log(shippingOptions);

  const handleUpdateQuantity = async (itemId: number, newQuantity: number, maxStock: number) => {
    if (newQuantity < 1 || newQuantity > maxStock) return
    setLoadingItems(prev => new Set(prev).add(itemId))

    try {
      await updateItemQuantity(itemId, newQuantity)
      // ✅ El padre ahora se actualiza automáticamente con useEffect
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la cantidad",
        variant: "destructive",
      })
    } finally {
      setLoadingItems(prev => {
        const next = new Set(prev)
        next.delete(itemId)
        return next
      })
    }
  }

  const handleRemoveItem = async (itemId: number) => {
    setLoadingItems(prev => new Set(prev).add(itemId))

    try {
      await removeItem(itemId)
      // ✅ El padre ahora se actualiza automáticamente con useEffect
      toast({
        title: "Producto eliminado",
        description: "El artículo se quitó del carrito",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el producto",
        variant: "destructive",
      })
    } finally {
      setLoadingItems(prev => {
        const next = new Set(prev)
        next.delete(itemId)
        return next
      })
    }
  }

  return (
    <div className="border p-4 rounded-lg shadow-sm space-y-4">
      <h3 className="font-semibold text-lg">Tienda #{storeId}</h3>

      {items.map(p => {
        const isLoading = loadingItems.has(p.id)
        const itemPrice = getItemPrice(p)
        const itemStock = getItemStock(p)
        const itemImage = getItemImage(p)
        const subtotal = itemPrice * p.quantity

        return (
          <div key={p.id} className="flex items-center justify-between py-2">
            <div className="flex items-center gap-4">
              <img 
                className="w-20 h-20 object-cover rounded" 
                src={`http://localhost:3000${itemImage}`} 
                alt={p.product.title} 
              />
              <div>
                <span className="font-medium">{p.product.title}</span>
                
                {/* Mostrar detalles de la variante si existe */}
                {p.variant && (
                  <div className="text-sm text-gray-600 mt-1">
                    {p.variant.attributes && Object.entries(p.variant.attributes).map(([key, value]) => (
                      <div key={key}>
                        <span className="font-medium">{key}:</span> {value as string}
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="flex items-center gap-1 mt-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => handleUpdateQuantity(p.id, p.quantity - 1, itemStock)}
                    disabled={isLoading || p.quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    min="1"
                    max={itemStock}
                    value={p.quantity}
                    onChange={e => {
                      const val = Number(e.target.value)
                      handleUpdateQuantity(p.id, val, itemStock)
                    }}
                    className="h-8 w-16 text-center"
                    disabled={isLoading}
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => handleUpdateQuantity(p.id, p.quantity + 1, itemStock)}
                    disabled={isLoading || p.quantity >= itemStock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleRemoveItem(p.id)}
                    disabled={isLoading}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
              {p.variant?.priceCents && p.variant.priceCents !== p.product.priceCents && (
                <div className="text-sm text-gray-500 line-through">
                </div>
              )}
            </div>
          </div>
        )
      })}

      <div className="space-y-2 pt-2">
        {shippingOptions.length === 0 && <p className="text-sm text-gray-500">Cargando envíos…</p>}

        {shippingOptions.map(opt => {
          const zone = opt.zones?.[0]
          const price = zone ? zone.priceCents : null

          return (
            <label key={opt.id} className="flex gap-3 cursor-pointer p-2 hover:bg-gray-50 rounded">
              <input
                type="radio"
                name={`shipping-${storeId}`}
                checked={selected === zone?.id}
                onChange={() => zone && onSelect(storeId, zone.id)}
                className="h-4 w-4"
              />
              <span className="flex">{shippingLabels[opt.type] || opt.type}</span>
              {price !== null ? `$${price.toFixed(2)}` : "No disponible"}
            </label>
          )
        })}
      </div>
    </div>
  )
}