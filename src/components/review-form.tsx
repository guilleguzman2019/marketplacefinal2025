"use client"

import { useState, useTransition } from "react"
import { Star } from "lucide-react"
import { createReviewAction } from "@/app/actions/review/review";// ajusta la ruta si está en otro lugar
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"

interface ReviewFormProps {
  productId: number
}

export function ReviewForm({ productId }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    startTransition(async () => {
      try {
        await createReviewAction(productId, { rating, comment })
        setComment("")
        setRating(0)
        router.refresh() // actualiza la página y muestra la nueva reseña
      } catch (err: any) {
        setError(err.message || "Error al enviar la reseña")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-6">
      <h3 className="text-lg font-semibold">Dejá tu reseña</h3>

      {/* Rating stars */}
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            onClick={() => setRating(star)}
            className={`h-6 w-6 cursor-pointer transition-colors ${
              star <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
            }`}
          />
        ))}
      </div>

      {/* Comment */}
      <Textarea
        placeholder="Escribí tu comentario (opcional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={500}
      />

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <Button type="submit" disabled={isPending || rating === 0}>
        {isPending ? "Enviando..." : "Enviar reseña"}
      </Button>
    </form>
  )
}
