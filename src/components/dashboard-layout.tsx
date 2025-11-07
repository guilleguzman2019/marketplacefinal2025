"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import {
  Home,
  Users,
  Music,
  Gift,
  ShoppingCart,
  Mail,
  PackageSearch,
  Store,
  LayoutDashboard,
  FileStack,
  Truck,
  Settings,
  FileSliders,
  LayoutPanelTop,
  DollarSign
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { signOut } from "next-auth/react"
import { getSiteConfigValue } from "@/app/actions/siteConfig/siteConfig"

type DashboardLayoutProps = {
  children: React.ReactNode
  role: "CUSTOMER_OWNER" | "ADMIN" 
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const [siteLogo, setSiteLogo] = useState("")
  const [siteName, setSiteName] = useState("Mi Tienda")

  // Cargar configuración del sitio
  useEffect(() => {
    const loadSiteConfig = async () => {
      try {
        const logo = await getSiteConfigValue("site_logo", "")
        const name = await getSiteConfigValue("site_name", "Mi Tienda")
        
        setSiteLogo(logo || "")
        setSiteName(name || "Mi Tienda")
      } catch (error) {
        console.error("Error loading site config:", error)
      }
    }

    loadSiteConfig()
  }, [])

  // Función para construir la URL completa
  const getFullImageUrl = (path: string) => {
    if (!path) return ""
    
    // Remover comillas si las tiene
    let cleanPath = path.replace(/"/g, '')
    
    // Si ya es una URL completa, devolverla tal cual
    if (cleanPath.startsWith('http')) {
      return cleanPath
    }
    
    // Si empieza con /, removerlo para evitar doble barra
    cleanPath = cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath
    
    return `http://localhost:3000/${cleanPath}`
  }

  const customerLinks = [
    { name: "Inicio", href: "/customer", icon: Home },
    { name: "Mis Compras", href: "/customer/buys", icon: PackageSearch },
    { name: "Mis Ventas", href: "/customer/sells", icon: PackageSearch },
    { name: "Mis Pagos", href: "/customer/pagos", icon: DollarSign },
    { name: "Direcciones", href: "/customer/addresses", icon: Store },
    { name: "Reseñas", href: "/customer/reviews", icon: Gift },
    { name: "Mis Tiendas", href: "/customer/shops", icon: Store },
    { name: "Productos", href: "/customer/products", icon: ShoppingCart },
    { name: "Metodos de Envios", href: "/customer/shippingMethod", icon: Truck },
  ]

  const adminLinks = [
    { name: "Inicio", href: "/admin", icon: Home },
    { name: "Usuarios", href: "/admin/users", icon: Users },
    { name: "Tiendas", href: "/admin/stores", icon: Store },
    { name: "Órdenes", href: "/admin/orders", icon: PackageSearch },
    { name: "Categorias", href: "/admin/category", icon: FileStack },
    { name: "Home Section", href: "/admin/homeSection", icon: LayoutPanelTop },
    { name: "Home Slider", href: "/admin/homeSlider", icon: FileSliders },
    { name: "Site Config", href: "/admin/siteConfig", icon: Settings },
  ]

  const links = [
    ...(role === "CUSTOMER_OWNER"
      ? customerLinks
      : adminLinks),
  ]

  const logoUrl = getFullImageUrl(siteLogo)

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#131921] border-r p-4 flex flex-col justify-between">
        <div>
          {/* Logo - Solo se muestra si hay URL de logo */}
          {logoUrl ? (
            <Link
              href="/"
              className="flex items-center justify-center gap-2 my-6"
            >
              <img
                className="w-30"
                src={logoUrl}
                alt={siteName}
              />
            </Link>
          ) : (
            <div className="h-16 my-6 flex items-center justify-center">
              <span className="text-white">No hay logo</span>
            </div>
          )}

          <nav className="space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center text-sm gap-3 text-white rounded-md px-3 py-2 transition hover:bg-[#232f3e]"
              >
                <link.icon className="w-6 h-6" />
                <span>{link.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 mt-8 p-2">
          <div>
            <p className="text-sm font-semibold text-white">Guillermo Guzman</p>
          </div>
        </div>
      </aside>

      {/* Main section */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="flex justify-end items-center bg-white border-b h-16 px-6 gap-3">
          <Button
           onClick={() => signOut({ callbackUrl: "/" })}
           className="bg-red-600 text-white hover:bg-red-500 cursor-pointer">
            Cerrar Sesión
          </Button>
        </header>

        {/* Main content */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}