import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"

interface CartSummaryProps {
  subtotalCents: number
  shippingCents: number
  totalCents: number
  itemCount: number
}

export function CartSummary({ subtotalCents, shippingCents, totalCents, itemCount }: CartSummaryProps) {
  const subtotal = (subtotalCents / 100).toFixed(2)
  const shipping = (shippingCents / 100).toFixed(2)
  const total = (totalCents / 100).toFixed(2)

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle>Resumen del pedido</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            Subtotal ({itemCount} {itemCount === 1 ? "artículo" : "artículos"})
          </span>
          <span className="font-medium">${subtotal}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Envío</span>
          <span className="font-medium text-green-600">
            {shippingCents > 0 ? `$${shipping}` : "Gratis"}
          </span>
        </div>
        <Separator />
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-primary">${total}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" size="lg">
          <Link href="/checkout">Proceder al pago</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
