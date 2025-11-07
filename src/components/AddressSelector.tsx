"use client";

import { useAddressesStore } from "@/store/useAddressesStore";
import { useRouter } from "next/navigation";

interface AddressSelectorProps {
  selectedAddress: number | null;
  onSelect: (id: number) => void;
}

export default function AddressSelector({
  selectedAddress,
  onSelect,
}: AddressSelectorProps) {
  const router = useRouter(); // 👈 para redirigir
  const addresses = useAddressesStore((s) => s.addresses);

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-3">
        <label className="font-bold text-gray-800">Dirección de envío</label>
        {/* 🔹 Botón para agregar nueva dirección */}
        <button
          onClick={() => router.push("http://localhost:3000/customer/addresses")}
          className="bg-black text-white text-sm py-1 px-3 rounded-lg hover:bg-gray-800 transition"
        >
          Nueva dirección
        </button>
      </div>

      {addresses.length > 0 ? (
        <div className="flex flex-col gap-3">
          {addresses.map((addr) => {
            const isSelected = selectedAddress === addr.id;
            return (
              <button
                key={addr.id}
                onClick={() => onSelect(addr.id)}
                className={`w-full text-left p-3 rounded-lg transition duration-200 ${
                  isSelected
                    ? "ring-2 ring-black font-semibold text-gray-900"
                    : "hover:bg-gray-50 text-gray-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={isSelected}
                    onChange={() => onSelect(addr.id)}
                    className="accent-black"
                  />
                  <span>
                    {addr.street} {addr.number}, {addr.city}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-gray-600">
          No tenés direcciones cargadas.
        </p>
      )}
    </div>
  );
}
