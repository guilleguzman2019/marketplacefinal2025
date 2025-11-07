"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Pencil,
  Trash,
  MoreVertical,
  Truck,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useShippingMethodStore } from "@/store/useShippingMethodStore";
import { useStoresStore } from "@/store/useStoresStore";
import Link from "next/link";

// 🧩 Página principal
export default function PageShippingMethod() {
  const { methods, loading, addMethod, updateMethod, removeMethod } =
    useShippingMethodStore();
  const { stores } = useStoresStore();

  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<any | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<number | "">("");
  const [form, setForm] = useState({
    storeId: undefined as number | undefined,
    name: "",
    type: "PICKUP" as const,
    coverageType: "NATIONAL" as const,
    zones: [] as any[],
  });

  const itemsPerPage = 5;

  // 🧾 Nombres amigables
  const friendlyTypeName: Record<string, string> = {
    PICKUP: "Retiro en tienda",
    FREE: "Envío gratis",
    FLAT_RATE: "Tarifa plana",
    CORREO_ARG: "Correo Argentino",
    OCA: "OCA",
  };

  const friendlyCoverageName: Record<string, string> = {
    NATIONAL: "Nacional",
    REGIONAL: "Regional",
  };

  // 🔍 Filtrado y paginación
  const filteredMethods = methods.filter((method) => {
    const matchesStore = selectedStoreId
      ? method.storeId === selectedStoreId
      : true;
    const methodName = method?.name?.toLowerCase?.() || "";
    const matchesName = methodName.includes(filter.toLowerCase());
    return matchesStore && matchesName;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMethods.length / itemsPerPage)
  );
  const paginated = filteredMethods.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  // ➕ Nuevo método
  const handleOpenNew = () => {
    setEditingMethod(null);
    setForm({
      storeId: undefined,
      name: "",
      type: "PICKUP",
      coverageType: "NATIONAL",
      zones: [],
    });
    setModalOpen(true);
  };

  const handleEdit = (method: any) => {
    setEditingMethod(method);
    setForm({
      storeId: method.storeId,
      name: method.name,
      type: method.type,
      coverageType: method.coverageType,
      zones: method.zones || [],
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Seguro que querés eliminar este método de envío?")) return;
    try {
      await removeMethod(id);
    } catch {
      alert("Error al eliminar el método de envío");
    }
  };

  const handleSubmit = async () => {
    if (!form.storeId) return alert("Seleccioná una tienda");
    if (!form.name.trim()) return alert("El nombre es obligatorio");

    try {
      if (editingMethod) {
        await updateMethod(editingMethod.id, form);
      } else {
        await addMethod({
          storeId: form.storeId,
          name: form.name,
          type: form.type,
          coverageType: form.coverageType,
          active: true,
          zones: form.zones,
        });
      }
      setModalOpen(false);
    } catch {
      alert("Error al guardar el método de envío");
    }
  };

  const formatPrice = (priceCents: number) =>
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(priceCents);

  // 🚫 Si no hay tiendas
  if (stores.length === 0) {
    return (
      <DashboardLayout role="CUSTOMER_OWNER">
        <div className="max-w-5xl mx-auto py-10 px-4 text-center">
          <Truck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Métodos de Envío</h2>
          <p className="text-gray-500 mb-6">
            Primero creá una tienda para gestionar envíos.
          </p>
          <Button asChild>
            <Link href="/dashboard/stores">
              <Plus className="w-4 h-4 mr-2" /> Crear Mi Primera Tienda
            </Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout role="CUSTOMER_OWNER">
        <div className="max-w-5xl mx-auto py-10 px-4 text-center">
          Cargando...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        {/* Encabezado */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Métodos de Envío</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nuevo Método
          </Button>
        </div>

        {/* Filtros */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <Select
            value={selectedStoreId === "" ? "all" : selectedStoreId.toString()}
            onValueChange={(v) => {
              setSelectedStoreId(v === "all" ? "" : Number(v));
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todas las tiendas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las tiendas</SelectItem>
              {stores.map((s) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="text"
            placeholder="Filtrar por nombre"
            className="w-[30%]"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {/* Tabla */}
        <Card>
          <CardContent className="p-0">
            {methods.length === 0 ? (
              <div className="text-center py-12">
                <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No tenés métodos de envío
                </h3>
                <p className="text-gray-500 mb-6">
                  Creá tu primer método de envío para comenzar.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-center">Tienda</TableHead>
                      <TableHead className="text-center">Nombre</TableHead>
                      <TableHead className="text-center">Tipo</TableHead>
                      <TableHead className="text-center">Cobertura</TableHead>
                      <TableHead className="text-center">Zonas</TableHead>
                      <TableHead className="text-center">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginated.map((m) => {
                      const store = stores.find((s) => s.id === m.storeId);
                      return (
                        <TableRow key={m.id}>
                          <TableCell className="text-center">
                            {store?.name || "?"}
                          </TableCell>
                          <TableCell className="text-center">
                            {m.name}
                          </TableCell>
                          <TableCell className="text-center">
                            {friendlyTypeName[m.type] || m.type}
                          </TableCell>
                          <TableCell className="text-center">
                            {friendlyCoverageName[m.coverageType] ||
                              m.coverageType}
                          </TableCell>
                          <TableCell className="text-center">
                            {m.zones.length}
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  className="w-8 h-8 p-0"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleEdit(m)}
                                >
                                  <Pencil className="w-4 h-4 mr-2" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(m.id)}
                                  className="text-red-600"
                                >
                                  <Trash className="w-4 h-4 mr-2" /> Eliminar
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Modal de edición */}
        {modalOpen && (
          <ModalMethodEditor
            form={form}
            setForm={setForm}
            editing={!!editingMethod}
            onClose={() => setModalOpen(false)}
            onSubmit={handleSubmit}
            stores={stores}
            formatPrice={formatPrice}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

// 🧱 Modal para crear/editar método
function ModalMethodEditor({
  form,
  setForm,
  onClose,
  onSubmit,
  editing,
  stores,
  formatPrice,
}: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-800"
        >
          <X className="w-6 h-6" />
        </button>

        <h3 className="text-lg font-semibold mb-4">
          {editing ? "Editar Método" : "Nuevo Método"}
        </h3>

        <div className="space-y-4">
          {/* Selector de Tienda */}
          <div className="flex items-center gap-5">
            <Select
              value={form.storeId?.toString() || ""}
              onValueChange={(v) =>
                setForm((f: any) => ({ ...f, storeId: Number(v) }))
              }
              disabled={editing}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una tienda" />
              </SelectTrigger>
              <SelectContent>
                {stores.map((s: any) => (
                  <SelectItem key={s.id} value={s.id.toString()}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              value={form.name}
              onChange={(e) =>
                setForm((f: any) => ({ ...f, name: e.target.value }))
              }
              placeholder="Nombre del método"
            />
          </div>

          {/* Tipo y cobertura */}
          <div className="flex items-center gap-4">
            <Select
              value={form.type}
              onValueChange={(v) => setForm((f: any) => ({ ...f, type: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PICKUP">Retiro en tienda</SelectItem>
                <SelectItem value="FREE">Envío gratis</SelectItem>
                <SelectItem value="FLAT_RATE">Tarifa plana</SelectItem>
                <SelectItem value="CORREO_ARG">Correo Argentino</SelectItem>
                <SelectItem value="OCA">OCA</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={form.coverageType}
              onValueChange={(v) =>
                setForm((f: any) => ({ ...f, coverageType: v }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Cobertura" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NATIONAL">Nacional</SelectItem>
                <SelectItem value="REGIONAL">Regional</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Editor de Zonas */}
          {form.coverageType !== "NATIONAL" &&
            form.type !== "PICKUP" && (
              <ZonesEditor
                zones={form.zones}
                setForm={setForm}
                formatPrice={formatPrice}
              />
            )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={onSubmit}>
              {editing ? "Guardar cambios" : "Crear método"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ✏️ Editor de zonas
function ZonesEditor({ zones, setForm, formatPrice }: any) {
  const [newZone, setNewZone] = useState({ province: "", priceCents: 0 });

  const handleAddZone = () => {
    if (!newZone.province.trim()) return alert("Provincia requerida");
    if (newZone.priceCents < 0) return alert("Precio inválido");

    setForm((f: any) => ({
      ...f,
      zones: [...f.zones, { ...newZone }],
    }));
    setNewZone({ province: "", priceCents: 0 });
  };

  const handleRemoveZone = (index: number) => {
    setForm((f: any) => ({
      ...f,
      zones: f.zones.filter((_: any, i: number) => i !== index),
    }));
  };

  return (
    <div className="border-t pt-4 space-y-3">
      <h3 className="font-medium">Zonas de Envío</h3>

      {zones.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay zonas agregadas.</p>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provincia</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {zones.map((z: any, i: number) => (
                <TableRow key={i}>
                  <TableCell>{z.province}</TableCell>
                  <TableCell>{formatPrice(z.priceCents)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveZone(i)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-lg">
        <Input
          placeholder="Provincia"
          value={newZone.province}
          onChange={(e) =>
            setNewZone((z) => ({ ...z, province: e.target.value }))
          }
        />
        <Input
          type="number"
          placeholder="Precio (centavos)"
          value={newZone.priceCents}
          onChange={(e) =>
            setNewZone((z) => ({ ...z, priceCents: Number(e.target.value) }))
          }
          min="0"
        />
        <Button onClick={handleAddZone} className="w-full">
          <Plus className="h-4 w-4 mr-2" /> Agregar
        </Button>
      </div>
    </div>
  );
}
