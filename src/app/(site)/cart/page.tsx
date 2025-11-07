"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useAddressesStore } from "@/store/useAddressesStore";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import AddressSelector from "@/components/AddressSelector";
import StoreSection from "@/components/storeSection";
import PaymentSelector from "@/components/PaymentSelector";
import LoadingScreen from "@/components/LoadingScreen";
import { Header } from "@/components/header";

import { calculateStoreTotals } from "@/app/actions/cart/shipping";
import { createOrder } from "@/app/actions/createOrder";
import { createCheckoutPreference } from "@/app/actions/mercadopago";

export default function CartPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const userId = session?.user?.id;

  const cart = useCartStore((state) => state.cart);
  const addresses = useAddressesStore((state) => state.addresses);

  const { clearCart } = useCartStore();

  // Función para obtener el precio correcto (variante o producto)
  const getItemPrice = (item: any) => {
    return item.variant?.priceCents || item.product.priceCents;
  };

  // Función para obtener el stock correcto (variante o producto)
  const getItemStock = (item: any) => {
    return item.variant?.inStock || item.product.inStock;
  };

  // Función para obtener la imagen correcta (variante o producto)
  const getItemImage = (item: any) => {
    return item.variant?.images?.[0] || item.product.imagesJson?.[0];
  };

  const grouped = cart.items.reduce((acc, p) => {
    const storeId = p.product.storeId;
    if (!acc[storeId]) acc[storeId] = [];
    acc[storeId].push(p);
    return acc;
  }, {} as Record<string, typeof cart.items>);

  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [shippingSelections, setShippingSelections] = useState<Record<string, any>>({});
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [totals, setTotals] = useState({
    stores: {},
    global: { subtotal: 0, shipping: 0, total: 0 },
  });

  // 🔹 Modal si no hay direcciones
  const [showAddressModal, setShowAddressModal] = useState(false);
  useEffect(() => {
    if (Array.isArray(addresses) && addresses.length === 0) {
      setShowAddressModal(true);
    } else {
      setShowAddressModal(false);
    }
  }, [addresses]);

  // 🔹 Recalcular totales cuando cambia el carrito o las selecciones de envío
  useEffect(() => {
    recalculateAllTotals();
  }, [cart.items, shippingSelections]);

  // Loader de sesión
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingScreen />
      </div>
    );
  }

  // Usuario no autenticado
  if (status === "unauthenticated" || !session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="grid grid-cols-1 md:grid-cols-2 bg-white shadow-lg rounded-lg overflow-hidden max-w-4xl">
          <div className="w-full h-full">
            <img
              src="https://media.istockphoto.com/id/1398965606/es/foto/padre-e-hija-de-compras-en-una-tienda-de-comestibles.jpg?s=612x612&w=0&k=20&c=e6eR8RVrKzfZ1SJzb7g3B-cyxPSl24MIlRCKP8gv7Hk="
              alt="Cliente comprando"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <button
              onClick={() => router.push("/login")}
              className="bg-black text-white py-3 px-6 rounded-lg hover:bg-gray-800 transition"
            >
              Para continuar iniciar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Función para seleccionar envío
  async function handleShippingSelect(storeId: string, methodZoneId: string) {
    setShippingSelections((prev) => ({ ...prev, [storeId]: methodZoneId }));
  }

  // 🔹 Función para recalcular TODOS los totales
  async function recalculateAllTotals() {
    const newStores: Record<string, any> = {};

    for (const [storeId, items] of Object.entries(grouped)) {
      const methodZoneId = shippingSelections[storeId];

      if (methodZoneId) {
        try {
          const res = await calculateStoreTotals({
            cartItems: items,
            selectedShippingMethodZoneId: methodZoneId,
          });
          newStores[storeId] = res;
        } catch {
          const subtotal = items.reduce(
            (sum, item) => sum + getItemPrice(item) * item.quantity,
            0
          );
          newStores[storeId] = { subtotal, shipping: 0, total: subtotal };
        }
      } else {
        const subtotal = items.reduce(
          (sum, item) => sum + getItemPrice(item) * item.quantity,
          0
        );
        newStores[storeId] = { subtotal, shipping: 0, total: subtotal };
      }
    }

    const subtotal = Object.values(newStores).reduce((t, s: any) => t + s.subtotal, 0);
    const shipping = Object.values(newStores).reduce((t, s: any) => t + s.shipping, 0);
    const total = subtotal + shipping;

    setTotals({ stores: newStores, global: { subtotal, shipping, total } });
  }

  const handlePay = async () => {
    if (!selectedPayment) return alert("Seleccioná una forma de pago");
    if (!selectedAddress) return alert("Seleccioná una dirección de envío");

    for (const storeId of Object.keys(grouped)) {
      if (!shippingSelections[storeId]) {
        return alert(`Seleccioná envío para la tienda ${storeId}`);
      }
    }

    const order = await createOrder({
      userId,
      stores: grouped,
      shippingSelections,
      addressId: Number(selectedAddress),
    });

    const mpItems = cart.items.map((item) => ({
      id: item.variant?.id || item.product.id,
      title: item.variant?.name || item.product.title,
      unit_price: getItemPrice(item),
      quantity: item.quantity,
      description: item.product.description || "",
    }));

    if (selectedPayment === "mp") {
      const { init_point } = await createCheckoutPreference({
        orderId: order.id,
        items: mpItems,
        shippingCost: totals.global.shipping,
        total: totals.global.total,
        addressId: order.addressId,
      });

      await clearCart();

      window.open(init_point, "_blank");
      window.location.href = `/order-confirmation/${order.id}`;
    } else if (selectedPayment === "paypal") {
      alert("PayPal integration pending");
    }
  };

  const isCartEmpty = Object.keys(grouped).length === 0;

  return (
    <>
      <div className="max-w-7xl mx-auto py-8 px-4">
        {showAddressModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full text-center">
              <h2 className="text-xl font-semibold mb-4">Agrega una dirección</h2>
              <p className="text-gray-600 mb-6">
                Debes agregar al menos una dirección para continuar con tu compra.
              </p>
              <button
                onClick={() => router.push("/customer/addresses")}
                className="bg-black text-white w-full py-2 rounded-lg mb-2 hover:bg-gray-800 transition"
              >
                Ir a direcciones
              </button>
              <button
                onClick={() => setShowAddressModal(false)}
                className="border border-gray-300 w-full py-2 rounded-lg hover:bg-gray-50 transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT SIDE */}
          <div className="md:col-span-2 space-y-6">
            {isCartEmpty ? (
              <div className="flex flex-col items-center justify-center py-16 text-center border border-gray-200 rounded-lg">
                <p className="text-gray-600 text-lg mb-4">Tu carrito está vacío</p>
                <button
                  onClick={() => router.push("/products")}
                  className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition"
                >
                  Ir a la tienda
                </button>
              </div>
            ) : (
              Object.entries(grouped).map(([storeId, items]) => (
                <StoreSection
                  key={storeId}
                  storeId={storeId}
                  items={items}
                  onSelect={handleShippingSelect}
                  selected={shippingSelections[storeId]}
                  recalculateTotals={recalculateAllTotals}
                  getItemPrice={getItemPrice}
                  getItemStock={getItemStock}
                  getItemImage={getItemImage}
                />
              ))
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="border p-4 rounded-lg space-y-4 shadow-sm">
            <h2 className="font-bold text-lg">Resumen de compra</h2>
            <p>Subtotal: ${(totals.global.subtotal).toFixed(2)}</p>
            <p>Envío: ${(totals.global.shipping).toFixed(2)}</p>

            <PaymentSelector onSelect={setSelectedPayment} />

            <AddressSelector
              selectedAddress={selectedAddress}
              onSelect={setSelectedAddress}
            />

            <h3 className="font-bold text-xl mt-4">
              Total: ${(totals.global.total).toFixed(2)}
            </h3>
            <button
              onClick={handlePay}
              disabled={isCartEmpty}
              className={`w-full py-2 rounded-lg transition ${
                isCartEmpty
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-yellow-400 text-white hover:bg-gray-800"
              }`}
            >
              Finalizar compra
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
