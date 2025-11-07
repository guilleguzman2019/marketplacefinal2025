"use client";
import { useState } from "react";

export default function PaymentSelector({ onSelect }) {
  const [selected, setSelected] = useState("");

  const handleChange = (value) => {
    setSelected(value);
    onSelect(value);
  };

  return (
    <div className="mt-4">
      <h3 className="font-bold mb-2">Método de pago</h3>

      <label className="flex items-center gap-2 mb-2 cursor-pointer">
        <input
          type="radio"
          name="paymentMethod"
          value="mp"
          checked={selected === "mp"}
          onChange={() => handleChange("mp")}
        />
        <span>Mercado Pago</span>
      </label>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="paymentMethod"
          value="paypal"
          checked={selected === "paypal"}
          onChange={() => handleChange("paypal")}
        />
        <span>PayPal</span>
      </label>
    </div>
  );
}
