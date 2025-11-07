// components/checkout-form.tsx
"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Plus, MapPin } from "lucide-react"

interface Address {
  id: number
  fullName: string
  street: string
  city: string
  state: string
  country: string
  postalCode: string
  phone?: string
}

interface CheckoutFormProps {
  addresses: Address[]
}

export function CheckoutForm({ addresses }: CheckoutFormProps) {
  const [selectedAddress, setSelectedAddress] = useState(
    addresses[0]?.id.toString() ?? "new"
  )

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Dirección de Envío
        </h2>

        <RadioGroup
          value={selectedAddress}
          onValueChange={setSelectedAddress}
          className="space-y-4"
        >
          {addresses.map((addr) => (
            <div key={addr.id} className="flex items-start space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value={addr.id.toString()} id={`addr-${addr.id}`} />
              <Label htmlFor={`addr-${addr.id}`} className="cursor-pointer flex-1">
                <div className="font-medium">{addr.fullName}</div>
                <div className="text-sm text-muted-foreground">
                  {addr.street}, {addr.city}, {addr.state}, {addr.country}, {addr.postalCode}
                </div>
                {addr.phone && (
                  <div className="text-sm text-muted-foreground">Tel: {addr.phone}</div>
                )}
              </Label>
            </div>
          ))}
        </RadioGroup>

        {selectedAddress === "new" && (
          <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
            <h3 className="font-medium">Nueva Dirección</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                name="fullName" 
                placeholder="Nombre completo" 
                required 
              />
              <Input 
                name="phone" 
                placeholder="Número de teléfono" 
                type="tel"
              />
              <Input 
                name="street" 
                placeholder="Dirección" 
                className="md:col-span-2" 
                required 
              />
              <Input 
                name="city" 
                placeholder="Ciudad" 
                required 
              />
              <Input 
                name="state" 
                placeholder="Provincia/Estado" 
                required 
              />
              <Input 
                name="postalCode" 
                placeholder="Código postal" 
                required 
              />
              <Input 
                name="country" 
                placeholder="País" 
                defaultValue="Argentina"
                required 
              />
            </div>
          </div>
        )}

        {/* Hidden input to pass selected address ID */}
        <input type="hidden" name="addressId" value={selectedAddress} />
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Método de Pago</h2>
        <RadioGroup defaultValue="mercadopago" className="space-y-2">
          <div className="flex items-center space-x-2 p-3 border rounded-lg">
            <RadioGroupItem value="mercadopago" id="mercadopago" />
            <Label htmlFor="mercadopago" className="cursor-pointer">
              <div className="font-medium">MercadoPago</div>
              <div className="text-sm text-muted-foreground">
                Paga con tarjeta, transferencia o efectivo
              </div>
            </Label>
          </div>
        </RadioGroup>
      </Card>
    </div>
  )
}
