import { getSiteConfigValue } from "@/app/actions/siteConfig/siteConfig"
import { Header } from "@/components/header"
import AmazonFooter from "@/components/footer"

async function getSiteConfigurations() {
  try {
    const [siteName, logo, primaryColor, secondaryColor, headerLinks] = await Promise.all([
      getSiteConfigValue("site_name"),
      getSiteConfigValue("site_logo"),
      getSiteConfigValue("primary_color"),
      getSiteConfigValue("secondary_color"),
      getSiteConfigValue("header_links")
    ])

    return {
      siteName: siteName || "Mi Tienda",
      logo: logo || "/default-logo.png",
      primaryColor: primaryColor || "#000000",
      secondaryColor: secondaryColor || "#666666",
      headerLinks: headerLinks || "[]"
    }
  } catch (error) {
    console.error("Error fetching site configurations:", error)
    return {
      siteName: "Mi Tienda",
      logo: "/default-logo.png",
      primaryColor: "#000000",
      secondaryColor: "#666666",
      headerLinks: "[]"
    }
  }
}

interface SiteLayoutProps {
  children: React.ReactNode
}

export default async function SiteLayout({ children }: SiteLayoutProps) {
  const siteConfig = await getSiteConfigurations()

  return (
    <>
      <Header siteConfig={siteConfig} />
      <main className="min-h-screen">
        {children}
      </main>
      <AmazonFooter siteConfig={siteConfig}/>
    </>
  )
}