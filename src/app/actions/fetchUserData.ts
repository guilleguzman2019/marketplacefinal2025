"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function fetchUserData() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Not authenticated");

  const { id, role } = session.user;

  console.log(role);

  let data: any = {
    user: session.user,
  };

  if (role === "ADMIN") {
    // ✅ ADMIN ve TODO
    data.stores = await prisma.store.findMany({
      include: {
        products: true,
        storeOrders: true,
        //shippingMethods: true,
        payouts: true,
      },
    });

    data.products = await prisma.product.findMany();
    data.reviews = await prisma.review.findMany();
    data.orders = await prisma.order.findMany();
    data.addresses = await prisma.address.findMany();
    data.siteConfig = await prisma.siteConfig.findMany();
    data.homeSections = await prisma.homeSection.findMany();
    data.headerSliders = await prisma.headerSlider.findMany();
  }

  if (role === "CUSTOMER_OWNER") {
    // ✅ OWNER: ver sus tiendas
    const stores = await prisma.store.findMany({
      where: { ownerId: id },
      include: {
        products: {
          include: {
            variants: true, // 👈 incluye las variantes del producto
          },
        },
        storeOrders: {
          include: {
            items: true,
            shippingMethod: true,
            store: true,
            order: {              // 👈 incluir el pedido principal
              include: {
                user: true,       // 👈 incluir el usuario que hizo la orden
              },
            },
          },
          orderBy: {
            createdAt: 'desc',    // 👈 ordenar los storeOrders por fecha (más nuevos primero)
          },
        },
        shippingMethods: {
          include: {
            zones: true,
          },
        },
        payouts: true,
      },
    });

    console.log('esto es el store');

    const productsFromStores = stores.flatMap((s) => s.products);
    const storeOrders = stores.flatMap((s) => s.storeOrders);

    const pagos = stores.flatMap((s) => s.payouts);

    const sortedStoreOrders = storeOrders.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const shippingMethods = stores.flatMap((s) => s.shippingMethods);

    const variantesProducts = stores.flatMap((store) =>
      store.products.flatMap((p) => p.variants)
    );

    // ✅ CUSTOMER: ver su actividad personal
    const customerOrders = await prisma.order.findMany({
      where: { userId: id },
      include: {
        subOrders: {
          include: {
            items: true,
            shippingMethod: true,
            store: true,
          },
        },
        payment: true,
        address: true,
      },
      orderBy: {
        createdAt: 'desc', // 'asc' si querés del más antiguo al más nuevo
      },
    });

    const reviews = await prisma.review.findMany({
      where: { userId: id },
      include: {
        product: {
          include: {
            store: true, // o select: { id: true, name: true } si solo querés esos campos
          }
        }
      },
    });

    const addresses = await prisma.address.findMany({
      where: { userId: id },
    });

    const addressesPrincipal = await prisma.address.findMany({
      where: { userId: id, isDefault: true },
    });


    const cart = await prisma.cart.findUnique({
      where: { userId: id },
      include: {
        items: {
          include: {
            product: {
              include: {
                store: true, // 👈 incluye la tienda del producto
              },
            },
            variant: true, // 👈 incluye todos los campos de la variante
          },
        },
      },
    });

    const categories = await prisma.category.findMany();

    const province = addressesPrincipal.length > 0 ? addressesPrincipal[0].state : null;


    data = {
      user: {
        ...session.user,
        province: province,
      },
      stores,
      products: productsFromStores,
      sells: sortedStoreOrders,
      buys: customerOrders,
      variants:variantesProducts,
      pagos,
      cart,
      shippingMethods,
      reviews,
      addresses,
      categories
    };
  }

  return data;
}
