"use client"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { ShoppingCart, Search, Menu } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useCartStore } from "@/store/useCartStore"
import { useAddressesStore } from "@/store/useAddressesStore"

interface SiteConfig {
  siteName: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  headerLinks: string;
}

interface HeaderProps {
  siteConfig: SiteConfig;
}

export function Header({ siteConfig }: HeaderProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoLoaded, setLogoLoaded] = useState(false)

  // Usar Zustand store para carrito y direcciones
  const cart = useCartStore((state) => state.cart)
  const addresses = useAddressesStore((state) => state.addresses)

  // Obtener la dirección por defecto
  const defaultAddress = addresses.find(address => address.isDefault)
  const displayCity = defaultAddress?.city || "Buenos Aires"


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const logoUrl = siteConfig.logo

  // Calcular cantidad total de items en el carrito
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)

  // Parsear los links del header si están disponibles
  const parsedHeaderLinks = siteConfig.headerLinks ? JSON.parse(siteConfig.headerLinks) : []

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Mobile layout */}
      <div 
        className="text-white px-2 py-2 flex items-center justify-between sm:hidden gap-2" 
        style={{ backgroundColor: siteConfig.primaryColor }}
      >
        {logoUrl ? (
          <Link href="/" className="shrink-0 mx-1">
            <img
              className="w-24 pt-3"
              src={logoUrl}
              alt={siteConfig.siteName}
              onLoad={() => setLogoLoaded(true)}
              onError={() => setLogoLoaded(false)}
            />
          </Link>
        ) : (
          <div className="w-24 h-10 shrink-0 mx-1 flex items-center justify-center text-xs">
            {siteConfig.siteName}
          </div>
        )}
        
        <form onSubmit={handleSearch} className="flex-1 max-w-[80%] mx-1">
          <div className="relative">
            <input
              type="search"
              placeholder="Search..."
              className="w-full rounded-md px-2 py-1.5 text-black outline-none bg-white text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-600"
            >
              <Search className="h-3 w-3" />
            </button>
          </div>
        </form>
        
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1 rounded-md hover:bg-gray-700 shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>
        
        <Link href="/cart" className="relative flex items-center p-1 shrink-0">
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-yellow-400 text-black rounded-full text-xs w-4 h-4 flex items-center justify-center">
              {cartCount > 9 ? "9+" : cartCount}
            </span>
          )}
        </Link>
      </div>

      {/* Dropdown menu mobile */}
      {menuOpen && (
        <div 
          className="sm:hidden flex flex-col gap-3 text-white p-3" 
          style={{ backgroundColor: siteConfig.secondaryColor }}
        >
          <Link href="/login" className="cursor-pointer">
            <div>
              <span className="text-xs">
                Hello, {session ? session.user.name : "Sign in"}
              </span>
              <div className="font-bold">Account & Lists</div>
            </div>
          </Link>
          <div className="cursor-pointer">
            <span className="text-xs">Returns</span>
            <div className="font-bold">& Orders</div>
          </div>
        </div>
      )}

      {/* Desktop layout */}
      <div 
        className="text-white hidden sm:flex items-center justify-between px-6 py-4 gap-4" 
        style={{ backgroundColor: siteConfig.primaryColor }}
      >
        {logoUrl ? (
          <Link href="/" className="flex items-center">
            <img
              className="w-30 mt-3"
              src={logoUrl}
              alt={siteConfig.siteName}
              onLoad={() => setLogoLoaded(true)}
              onError={() => setLogoLoaded(false)}
            />
          </Link>
        ) : (
          <div className="w-30 h-10 flex items-center">{siteConfig.siteName}</div>
        )}
        
        <Link href="/customer/addresses" className="cursor-pointer">
          <div className="flex flex-col leading-tight">
            <span className="text-xs text-gray-300">Deliver to</span>
            <span className="font-bold">{displayCity}</span>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="flex flex-1 max-w-2xl mx-4">
          <input
            type="search"
            placeholder="Search products..."
            className="flex-1 text-sm rounded-l-md px-3 py-2 text-black outline-none bg-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            type="submit"
            className="hover:bg-yellow-500 text-black px-4 rounded-r-md flex items-center justify-center"
            style={{ backgroundColor: siteConfig.secondaryColor }}
          >
            <Search className="h-5 w-5" />
          </button>
        </form>

        <Link href="/login" className="cursor-pointer">
          <div className="flex flex-col cursor-pointer">
            <span className="text-xs">Hello, {session ? session.user.name : "Sign in"}</span>
            <span className="font-bold">Account & Lists</span>
          </div>
        </Link>

        <Link href="/customer/buys" className="cursor-pointer">
          <div className="flex flex-col cursor-pointer">
            <span className="text-xs">Returns</span>
            <span className="font-bold">& Orders</span>
          </div>
        </Link>

        <Link href="/cart" className="relative flex items-center cursor-pointer">
          <ShoppingCart className="h-7 w-7" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-yellow-400 text-black rounded-full text-xs w-5 h-5 flex items-center justify-center">
              {cartCount}
            </span>
          )}
          <span className="hidden sm:inline font-bold ml-1">Cart</span>
        </Link>
      </div>

      {/* Secondary bar */}
      <div 
        className="text-white flex gap-4 px-4 py-2 text-sm overflow-x-auto" 
        style={{ backgroundColor: siteConfig.secondaryColor }}
      >
        {/* Mostrar links personalizados si existen, sino mostrar los por defecto */}
        {parsedHeaderLinks.length > 0 ? (
          parsedHeaderLinks.map((link: { url: string; label: string }, index: number) => (
            <Link key={index} href={link.url} className="hover:underline whitespace-nowrap">
              {link.label}
            </Link>
          ))
        ) : (
          <>
            <Link href="/categories" className="hover:underline">All</Link>
            <Link href="/electronics" className="hover:underline">Electronics</Link>
            <Link href="/fashion" className="hover:underline">Fashion</Link>
            <Link href="/prime" className="hover:underline">Prime</Link>
            <Link href="/products" className="hover:underline">Tienda</Link>
          </>
        )}
      </div>
    </header>
  )
}