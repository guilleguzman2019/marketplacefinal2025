import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const publicPaths = ["/", "/about", "/terms"];
const authPaths = ["/login", "/register"];
const customerPaths = ["/customer", "/dashboard", "/profile"]; // rutas base de CUSTOMER_OWNER
const adminPaths = ["/admin"]; // rutas base de ADMIN

const secret = process.env.NEXTAUTH_SECRET;

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname.replace(/\/+$/, "") || "/";

  // Obtenemos el token del usuario
  const token = await getToken({ req, secret });
  const isLoggedIn = Boolean(token);
  const role = token?.role; // asumimos que el token tiene el campo 'role'

  // 1. Rutas públicas → dejar pasar siempre
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // 2. Rutas de auth → redirigir si ya está logueado
  if (authPaths.includes(pathname)) {
    if (isLoggedIn) {
      const url = req.nextUrl.clone();
      // Redirigimos según rol
      url.pathname = role === "ADMIN" ? "/admin" : "/customer";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 3. Verificar rutas de customer (incluyendo sub-rutas)
  const isCustomerPath = customerPaths.some(path => 
    pathname === path || pathname.startsWith(path + "/")
  );

  // 4. Verificar rutas de admin (incluyendo sub-rutas)
  const isAdminPath = adminPaths.some(path => 
    pathname === path || pathname.startsWith(path + "/")
  );

  // 5. Rutas privadas → redirigir al login si NO está logueado
  if (isCustomerPath || isAdminPath) {
    if (!isLoggedIn) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("callbackUrl", req.nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    // 6. Control de roles
    if (role === "ADMIN" && isCustomerPath) {
      // ADMIN no puede acceder a rutas de CUSTOMER_OWNER
      const url = req.nextUrl.clone();
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }

    if (role === "CUSTOMER_OWNER" && isAdminPath) {
      // CUSTOMER_OWNER no puede acceder a rutas de ADMIN
      const url = req.nextUrl.clone();
      url.pathname = "/customer";
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // 7. Rutas no especificadas → dejar pasar por defecto
  return NextResponse.next();
}

// Aplicar middleware a todas las rutas excepto assets estáticos y APIs
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};