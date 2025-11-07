import { redirect } from "next/navigation"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const params = await searchParams
  if (params.q) {
    redirect(`/products?q=${encodeURIComponent(params.q)}`)
  }
  redirect("/products")
}
