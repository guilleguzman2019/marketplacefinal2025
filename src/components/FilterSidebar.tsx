"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { ChangeEvent } from "react"
import { Button } from "@/components/ui/button"
import { RotateCcw } from "lucide-react"

interface FilterSidebarProps {
  categories: { id: string; name: string; slug: string }[]
  stores: { id: string; name: string; slug: string }[]
}

export function FilterSidebar({ categories, stores }: FilterSidebarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // función para actualizar parámetros de query
  const updateQuery = (key: string, value: string | null) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()))
    if (value === null || value === "") {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    const href = `/products?${params.toString()}`
    router.push(href)
  }

  const onCategoryChange = (e: ChangeEvent<HTMLInputElement>) => {
    const slug = e.target.value
    updateQuery("category", slug)
  }

  const onStoreChange = (e: ChangeEvent<HTMLInputElement>) => {
    const slug = e.target.value
    updateQuery("store", slug)
  }

  const onPriceMinChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    updateQuery("priceMin", val)
  }

  const onPriceMaxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    updateQuery("priceMax", val)
  }

  // ✅ Función para limpiar todos los filtros
  const handleResetFilters = () => {
    router.push("/products") // redirige a la página base sin query params
  }

  return (
    <div className="space-y-6">

      {/* 🔘 Botón para limpiar filtros */}
      <div className="p-3">
        <Button
          variant="outline"
          onClick={handleResetFilters}
          className="w-full flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Limpiar filtros
        </Button>
      </div>

      {/* Categorías */}
      <div className="p-2">
        <h2 className="font-semibold mb-4">Categories</h2>
        <div className="space-y-2">
          {categories.map((category) => (
            <label key={category.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="category"
                value={category.slug}
                checked={searchParams.get("category") === category.slug}
                onChange={onCategoryChange}
                className="w-4 h-4"
              />
              {category.name}
            </label>
          ))}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="category"
              value=""
              checked={!searchParams.get("category")}
              onChange={onCategoryChange}
              className="w-4 h-4"
            />
            All Categories
          </label>
        </div>
      </div>

      {/* Tiendas */}
      <div className="p-2">
        <h2 className="font-semibold mb-4">Stores</h2>
        <div className="space-y-2">
          {stores.map((store) => (
            <label key={store.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="store"
                value={store.slug}
                checked={searchParams.get("store") === store.slug}
                onChange={onStoreChange}
                className="w-4 h-4"
              />
              {store.name}
            </label>
          ))}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="store"
              value=""
              checked={!searchParams.get("store")}
              onChange={onStoreChange}
              className="w-4 h-4"
            />
            All Stores
          </label>
        </div>
      </div>

      {/* Precio */}
      <div className="p-2">
        <h2 className="font-semibold mb-4">Price</h2>
        <div className="space-y-2">
          <input
            type="number"
            name="priceMin"
            placeholder="Min price"
            value={searchParams.get("priceMin") ?? ""}
            onChange={onPriceMinChange}
            className="w-full px-3 py-2 border rounded"
          />
          <input
            type="number"
            name="priceMax"
            placeholder="Max price"
            value={searchParams.get("priceMax") ?? ""}
            onChange={onPriceMaxChange}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
      </div>

    </div>
  )
}
