"use client";

import { useEffect } from "react";


// ✅ Marketplace stores
import { useStoresStore } from "@/store/useStoresStore";
import { useProductsStore } from "@/store/useProductsStore";
import { useCategoriesStore } from "@/store/useCategoriesStore";
import { useReviewsStore } from "@/store/useReviewsStore";
import { useAddressesStore } from "@/store/useAddressesStore";
import { useBuysStore } from "@/store/useBuysStore"; // customer + store orders
import { useSellsStore } from "@/store/useSellsStore";
import { useShippingMethodStore } from "@/store/useShippingMethodStore";
import { useCartStore } from "@/store/useCartStore";
import {usePayoutsStore} from "@/store/usePayoutsStore"
import {useAuthStore} from "@/store/useAuthStore"
import {useProductVariantStore} from "@/store/useProductsVariantStore"

export default function AppInitializer({ initialData, children }) {
  //const setUser = useAuthStore((s) => s.setUser);

  const setStores = useStoresStore((s) => s.setStores);
  const setProducts = useProductsStore((s) => s.setProducts);
  const setCategories = useCategoriesStore((s) => s.setCategories);
  const setReviews = useReviewsStore((s) => s.setReviews);
  const setAddresses = useAddressesStore((s) => s.setAddresses);
  const setBuys = useBuysStore((s) => s.setBuys);
  const setSells = useSellsStore((s) => s.setSells);
  const setMethodShipping = useShippingMethodStore((s) => s.setMethodShipping);
  const setCart = useCartStore((s) => s.setCart);
  const setPayout = usePayoutsStore((s) => s.setPayouts);
  const setUser = useAuthStore((s) => s.setUser);
  const setVariant = useProductVariantStore((s) => s.setVariants);

  useEffect(() => {
    if (!initialData) return;


    // ✅ 1) Auth
    //if (initialData.user) setUser(initialData.user);

    // ✅ 2) Hydrate from SSR initial data
    if (initialData.stores) setStores(initialData.stores);
    if (initialData.products) setProducts(initialData.products);
    if (initialData.categories) setCategories(initialData.categories);
    if (initialData.reviews) setReviews(initialData.reviews);
    if (initialData.addresses) setAddresses(initialData.addresses);
    if (initialData.buys) setBuys(initialData.buys);
    if (initialData.sells) setSells(initialData.sells);
    if (initialData.shippingMethods) setMethodShipping(initialData.shippingMethods);
    if (initialData.cart) setCart(initialData.cart);
    if (initialData.pagos) setPayout(initialData.pagos);
    if (initialData.user) setUser(initialData.user);
    if (initialData.variants) setVariant(initialData.variants);


  }, [initialData]);

  return <>{children}</>;
}
