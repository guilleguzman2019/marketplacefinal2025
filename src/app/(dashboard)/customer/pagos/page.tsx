"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePayoutsStore } from "@/store/usePayoutsStore";

export default function PagePayouts() {
  const payouts = usePayoutsStore((s) => s.payouts);

  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const filtered = payouts.filter((p) => p.id.toString().includes(filter));
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const formatPrice = (cents: number) =>
    new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(cents);

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h2 className="text-2xl font-bold mb-6">Mis Pagos</h2>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Filtrar por ID"
            className="border px-3 py-2 text-sm rounded-md w-full md:w-64"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          />
        </div>

        <Card>
          <CardContent className="px-4">
            {payouts.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay payouts registrados</h3>
                <p className="text-gray-500 mb-4">Los pagos a tus tiendas aparecerán acá cuando se generen.</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">ID</TableHead>
                        <TableHead className="text-center">Store ID</TableHead>
                        <TableHead className="text-center">StoreOrder ID</TableHead>
                        <TableHead className="text-center">Monto</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-center">Creado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginated.map((payout) => (
                        <TableRow key={payout.id}>
                          <TableCell className="text-center">{payout.id}</TableCell>
                          <TableCell className="text-center">{payout.storeId}</TableCell>
                          <TableCell className="text-center">{payout.storeOrderId || "-"}</TableCell>
                          <TableCell className="text-center font-semibold">{formatPrice(payout.amountCents)}</TableCell>
                          <TableCell className="text-center">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              payout.status === "pending" ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"
                            }`}>
                              {payout.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">{new Date(payout.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Paginación */}
                {filtered.length > itemsPerPage && (
                  <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      Mostrando {(page - 1) * itemsPerPage + 1}-{Math.min(page * itemsPerPage, filtered.length)} de {filtered.length} payout{filtered.length === 1 ? "" : "s"}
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

