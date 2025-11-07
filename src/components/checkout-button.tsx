"use client"

import { Button } from "@/components/ui/button"

interface CheckoutButtonProps {
  loading: boolean
}

export function CheckoutButton({ loading }: CheckoutButtonProps) {
  return (
    <Button type="submit" className="w-[50%]" disabled={loading}>
      {loading ? "Processing..." : "Pagar"}
    </Button>
  )
}
