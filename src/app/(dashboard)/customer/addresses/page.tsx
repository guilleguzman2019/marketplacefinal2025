"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Plus,
  Pencil,
  Trash,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { DashboardLayout } from "@/components/dashboard-layout";
import { MoreVertical } from "lucide-react";

import { 
  deleteAddressAction, 
  setDefaultAddressAction,
  fetchAddresses,
  type Address,
  type AddressFormData 
} from "@/app/actions/address/address";
import { convertSegmentPathToStaticExportFilename } from "next/dist/shared/lib/segment-cache/segment-value-encoding";

import { useAddressesStore } from "@/store/useAddressesStore";

export default function AddressesPage() {
  
  const addresses = useAddressesStore((s) => s.addresses);
  const createAddress = useAddressesStore((s) => s.createAddress);
  const updateAddress = useAddressesStore((s) => s.updateAddress);
  const deleteAddress = useAddressesStore((s) => s.deleteAddress);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [form, setForm] = useState<AddressFormData>({ 
    fullName: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Argentina",
    phone: "",
    isDefault: false
  });
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  const { data: session } = useSession();


  const filtered = addresses.filter((address) =>
    address.fullName.toLowerCase().includes(filter.toLowerCase()) ||
    address.street.toLowerCase().includes(filter.toLowerCase()) ||
    address.city.toLowerCase().includes(filter.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleOpenNew = () => {
    setEditingAddress(null);
    setForm({ 
      fullName: "",
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Argentina",
      phone: "",
      isDefault: addresses.length === 0 // Primera dirección como default
    });
    setModalOpen(true);
  };

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setForm({
      fullName: address.fullName,
      street: address.street,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      phone: address.phone || "",
      isDefault: address.isDefault
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar esta dirección?")) return;
    
    await deleteAddress(id);
  };

  const handleSetDefault = async (id: number) => {
    await setDefaultAddressAction(id);
    await loadAddresses();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, form);
      } else {
        await createAddress(form);
      }

      setModalOpen(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error al guardar la dirección. Por favor, intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAddress = (address: Address) => {
    return `${address.street}, ${address.city}, ${address.state}, ${address.postalCode}`;
  };

  if (loading) {
    return (
      <DashboardLayout role="CUSTOMER_OWNER">
        <div className="max-w-6xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando direcciones...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Mis Direcciones</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nueva Dirección
          </Button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Filtrar por nombre, calle o ciudad"
            className="border px-3 py-2 text-sm rounded-md w-full md:w-64"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          />
        </div>

        <Card>
          <CardContent className="px-4">
             {addresses.length === 0 ? (
              // 🔹 Mensaje si no hay tiendas
              <div className="text-center py-12">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tenés direcciones guardadas.</h3>
                <p className="text-gray-500 mb-6">
                  Agregá tu primera dirección para realizar compras más rápido.
                </p>
              </div>
            ) : (
              <>
            <div className="overflow-x-auto w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-center">Nombre</TableHead>
                    <TableHead className="text-center">Dirección</TableHead>
                    <TableHead className="text-center">Teléfono</TableHead>
                    <TableHead className="text-center">Predeterminada</TableHead>
                    <TableHead className="text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((address) => (
                    <TableRow key={address.id} className={address.isDefault ? "bg-green-50" : ""}>
                      <TableCell className="text-center">
                        <div className="font-medium">{address.fullName}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">{formatAddress(address)}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">{address.country}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        {address.phone ? (
                          <span className="text-sm">{address.phone}</span>
                        ) : (
                          <span className="text-xs text-gray-400">No especificado</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {address.isDefault ? (
                          <div className="flex items-center justify-center gap-1 text-green-600">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="text-sm font-medium">Predeterminada</span>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSetDefault(address.id)}
                            className="text-xs"
                          >
                            Establecer como predeterminada
                          </Button>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-8 h-8 p-0">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(address)}>
                              <Pencil className="w-4 h-4 mr-2" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(address.id)}
                              className="text-red-600"
                            >
                              <Trash className="w-4 h-4 mr-2" /> Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Paginación */}
            {filtered.length > itemsPerPage && (
              <div className="flex items-center justify-between px-4 py-4 border-t">
                <div className="text-sm text-gray-500">
                  Mostrando {(page - 1) * itemsPerPage + 1}-{Math.min(page * itemsPerPage, filtered.length)} de {filtered.length} dirección{filtered.length === 1 ? "" : "es"}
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

        {/* Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => { setModalOpen(false); setEditingAddress(null); }}
                aria-label="Cerrar"
              >
                ×
              </button>
              <h3 className="text-lg font-semibold mb-4">
                {editingAddress ? "Editar Dirección" : "Nueva Dirección"}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block mb-1 text-sm">Nombre*</label>
                  <input
                    placeholder="Direccion 1"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-sm">Calle y número *</label>
                  <input
                    placeholder="Av. Siempre Viva 742"
                    required
                    value={form.street}
                    onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1 text-sm">Ciudad *</label>
                    <input
                      placeholder="Buenos Aires"
                      required
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-sm">Provincia *</label>
                    <select
                      required
                      value={form.state}
                      onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="">Seleccioná una provincia</option>
                      <option value="Buenos Aires">Buenos Aires</option>
                      <option value="Ciudad Autónoma de Buenos Aires">Ciudad Autónoma de Buenos Aires</option>
                      <option value="Catamarca">Catamarca</option>
                      <option value="Chaco">Chaco</option>
                      <option value="Chubut">Chubut</option>
                      <option value="Córdoba">Córdoba</option>
                      <option value="Corrientes">Corrientes</option>
                      <option value="Entre Ríos">Entre Ríos</option>
                      <option value="Formosa">Formosa</option>
                      <option value="Jujuy">Jujuy</option>
                      <option value="La Pampa">La Pampa</option>
                      <option value="La Rioja">La Rioja</option>
                      <option value="Mendoza">Mendoza</option>
                      <option value="Misiones">Misiones</option>
                      <option value="Neuquén">Neuquén</option>
                      <option value="Río Negro">Río Negro</option>
                      <option value="Salta">Salta</option>
                      <option value="San Juan">San Juan</option>
                      <option value="San Luis">San Luis</option>
                      <option value="Santa Cruz">Santa Cruz</option>
                      <option value="Santa Fe">Santa Fe</option>
                      <option value="Santiago del Estero">Santiago del Estero</option>
                      <option value="Tierra del Fuego, Antártida e Islas del Atlántico Sur">
                        Tierra del Fuego, Antártida e Islas del Atlántico Sur
                      </option>
                      <option value="Tucumán">Tucumán</option>
                    </select>
                  </div>

                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1 text-sm">Código Postal *</label>
                    <input
                      placeholder="C1430"
                      required
                      value={form.postalCode}
                      onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-sm">País *</label>
                    <select
                      required
                      value={form.country}
                      onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="Argentina">Argentina</option>
                      <option value="Uruguay">Uruguay</option>
                      <option value="Chile">Chile</option>
                      <option value="Brasil">Brasil</option>
                      <option value="Paraguay">Paraguay</option>
                      <option value="Bolivia">Bolivia</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-sm">Teléfono</label>
                  <input
                    placeholder="+54 11 1234-5678"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={form.isDefault}
                    onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="isDefault" className="text-sm">
                    Establecer como dirección predeterminada
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    type="button" 
                    onClick={() => { setModalOpen(false); setEditingAddress(null); }}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Guardando..." : (editingAddress ? "Guardar cambios" : "Crear dirección")}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}