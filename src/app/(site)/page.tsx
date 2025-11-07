import { prisma } from "@/lib/prisma"
import { ProductCard } from "@/components/product-card"
import { Header } from "@/components/header"
import ImageSlider from "@/components/slider"
import AmazonFooter from "@/components/footer"
import HeroVendedores from "@/components/HeroVendedores"
import HomeSectionsContainer from '@/components/homeSectionsContainer';
import CategoriesGrid from "@/components/gridProducts"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getSiteConfigValue } from "@/app/actions/siteConfig/siteConfig"

async function getFeaturedProducts() {
  const products = await prisma.product.findMany({
    take: 12,
    orderBy: { createdAt: "desc" },
    include: {
      store: { select: { name: true, slug: true } },
    },
  })

  return products
}

async function getCategories() {
  return await prisma.category.findMany({
    take: 6,
  })
}


export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(), 
    getCategories(),
  ])

  return (
    <>
      <main>
        <ImageSlider/>
        
        {categories.length > 0 && (
          <section className="py-5 bg-muted/30">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className="flex flex-col p-6 bg-card rounded-lg border hover:border-primary hover:shadow-md transition-all"
                  >
                    <img className="w-30 mx-auto" src={category.image} alt="" />
                    <span className="font-medium text-center">{category.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
       
        {/* Categories <CategoriesGrid/> */}
        <HomeSectionsContainer/>
        <HeroVendedores/>
      </main>
    </>
  )
}