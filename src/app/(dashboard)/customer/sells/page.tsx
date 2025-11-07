"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Store } from "lucide-react"; // 👈 agregado Store icon
import { useSellsStore } from "@/store/useSellsStore";

export default function PageSells() {
  const sells = useSellsStore((s) => s.sells);

  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  // Filtrado simple por ID de venta
  const filtered = sells.filter((sell) => sell.id.toString().includes(filter));
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const formatPrice = (priceCents: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(priceCents);

  const arrayMetodos: Record<string, string> = {
    PICKUP: "Retiro en tienda",
    FREE: "Envío gratuito",
    FLAT_RATE: "Tarifa plana",
    CORREO_ARG: "Correo Argentino",
    OCA: "OCA (Correo privado)",
  };

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h2 className="text-2xl font-bold mb-6">Mis Ventas</h2>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Filtrar por ID de venta"
            className="border px-3 py-2 text-sm rounded-md w-full md:w-64"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          />
        </div>

        <Card>
          <CardContent className="px-4">
            {sells.length === 0 ? (
              // 🔹 Mensaje cuando no hay ventas
              <div className="text-center py-12">
                <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tenés ventas registradas</h3>
                <p className="text-gray-500 mb-4">
                  Aún no realizaste ninguna venta. Cuando vendas algo, aparecerá acá.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">#</TableHead>
                        <TableHead className="text-center">ID</TableHead>
                        <TableHead className="text-center">Tienda</TableHead>
                        <TableHead className="text-center">Subtotal</TableHead>
                        <TableHead className="text-center">Envio</TableHead>
                        <TableHead className="text-center">Total</TableHead>
                        <TableHead className="text-center">Usuario</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-center">Items</TableHead>
                        <TableHead className="text-center">Metodo de envio</TableHead>
                        <TableHead className="text-center">Fecha</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginated.map((sell, index) => (
                        <TableRow key={sell.id}>
                          <TableCell className="text-center">{(page - 1) * itemsPerPage + index + 1}</TableCell>
                          <TableCell className="text-center">{sell.id}</TableCell>
                          <TableCell className="text-center">{sell.store?.name || "-"}</TableCell>
                          <TableCell className="text-center font-semibold">{formatPrice(sell.subtotalCents)}</TableCell>
                          <TableCell className="text-center font-semibold">{formatPrice(sell.shippingPriceCents)}</TableCell>
                          <TableCell className="text-center font-semibold">{formatPrice(sell.totalCents)}</TableCell>
                          <TableCell className="text-center">{sell.order?.user?.name || "-"}</TableCell>
                          <TableCell className="text-center">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                sell.status === "PENDING"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : sell.status === "COMPLETED"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {sell.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            {sell.items.length} item{sell.items.length === 1 ? "" : "s"}
                          </TableCell>
                          <TableCell className="text-center">{arrayMetodos[sell.shippingMethod.type]}</TableCell>
                          <TableCell className="text-center">{sell.createdAt.toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Paginación */}
                {filtered.length > itemsPerPage && (
                  <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      Mostrando {(page - 1) * itemsPerPage + 1}-{Math.min(page * itemsPerPage, filtered.length)} de{" "}
                      {filtered.length} venta{filtered.length === 1 ? "" : "s"}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <Button
                          key={i}
                          size="sm"
                          className={`px-3 py-1 rounded-md text-sm font-medium ${
                            page === i + 1
                              ? "bg-primary text-white"
                              : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                          }`}
                          onClick={() => setPage(i + 1)}
                        >
                          {i + 1}
                        </Button>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
