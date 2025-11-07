"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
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

import { Plus, Pencil, Trash, ChevronLeft, ChevronRight, Eye, MoreVertical, StoreIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { DashboardLayout } from "@/components/dashboard-layout";

import { useStoresStore } from "@/store/useStoresStore";

import { uploadImage, deleteImage } from "@/app/actions/image/image"; // Importa directamente tus funciones
import { Store } from "@/app/actions/store/store";

export default function ShopsPage() {

  const stores = useStoresStore((s) => s.stores);
  const createStore = useStoresStore((s) => s.createStore);
  const updateStore = useStoresStore((s) => s.updateStore);
  const deleteStore = useStoresStore((s) => s.deleteStore);


  const [modalOpen, setModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "", logo: "", ownerId: '' });
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const itemsPerPage = 5;

  const { data: session } = useSession();

  console.log(stores);

  useEffect(() => {
    if (session?.user?.id) {
      setForm((f) => ({ ...f, ownerId: session.user.id }));
    }
  }, [session]);


  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = stores.filter((s) =>
    s.name?.toLowerCase().includes(filter.toLowerCase()) ||
    s.slug?.toLowerCase().includes(filter.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleOpenNew = () => {
    setEditingStore(null);
    setForm({ name: "", slug: "", description: "", logo: "", ownerId: session?.user?.id || '' });
    setModalOpen(true);
  };

  const handleEdit = (store: Store) => {
    setEditingStore(store);
    setForm({
      name: store.name,
      slug: store.slug,
      description: store.description ?? "",
      logo: store.logo ?? "",
      ownerId: session?.user?.id || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar esta tienda?")) return;
    
    // Eliminar la imagen asociada si existe
    const storeToDelete = (stores || []).find(store => store.id === id);
    if (storeToDelete?.logo) {
      await deleteImage(storeToDelete.logo);
    }
    
    await deleteStore(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let logoUrl = form.logo;

      // Si hay una nueva imagen (base64 data URL), subirla usando tu función existente
      if (form.logo && form.logo.startsWith('data:image')) {
        logoUrl = await uploadImage(form.logo);
      }

      const formData = {
        ...form,
        logo: logoUrl
      };

      if (editingStore) {
        // Si estamos editando y hay una nueva imagen, eliminar la anterior
        if (form.logo.startsWith('data:image') && editingStore.logo) {
          await deleteImage(editingStore.logo);
        }
        await updateStore({ id: editingStore.id, ...formData });
      } else {
        await createStore(formData); // que devuelva la tienda creada
      }

      setModalOpen(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error al guardar la tienda. Por favor, intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];

    // Validaciones opcionales
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert("La imagen es demasiado grande. Máximo 5MB.");
      return;
    }

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      alert("Por favor, selecciona un archivo de imagen válido.");
      return;
    }

    // Mostrar preview temporal con base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((f) => ({ ...f, logo: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  // Abrir el selector de archivos
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Limpiar la imagen
  const handleClearImage = () => {
    setForm((f) => ({ ...f, logo: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Mis Tiendas</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nueva Tienda
          </Button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Filtrar por nombre o slug..."
            className="border px-3 py-2 text-sm rounded-md w-full md:w-64"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          />
        </div>

        <Card>
          <CardContent className="px-4">
            {(stores || []).length === 0 ? (
              // 🔹 Mensaje si no hay tiendas
              <div className="text-center py-12">
                <StoreIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tenés tiendas creadas</h3>
                <p className="text-gray-500 mb-6">
                  Creá tu primera tienda para comenzar a vender tus productos.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Logo</TableHead>
                        <TableHead className="text-center">Nombre</TableHead>
                        <TableHead className="text-center">Slug</TableHead>
                        <TableHead className="text-center">Descripción</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginated.map((store) => (
                        <TableRow key={store?.id}>
                          <TableCell className="text-center !p-1">
                            {store?.logo ? (
                              <img
                                src={store?.logo || "" }
                                alt={`Logo de ${store?.name}`}
                                className="!w-15 !h-15 object-cover mx-auto rounded"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-200 rounded-full mx-auto flex items-center justify-center">
                                <span className="text-xs text-gray-500">Sin logo</span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">{store?.name || ""}</TableCell>
                          <TableCell className="text-center">{store?.slug || ""}</TableCell>
                          <TableCell className="text-center max-w-xs truncate">
                            {store?.description || "-"}
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-8 h-8 p-0">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(store)}>
                                  <Pencil className="w-4 h-4 mr-2" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(store.id)}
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
                      Mostrando {(page - 1) * itemsPerPage + 1}-
                      {Math.min(page * itemsPerPage, filtered.length)} de {filtered.length} tienda
                      {filtered.length === 1 ? "" : "s"}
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
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => { setModalOpen(false); setEditingStore(null); }}
                aria-label="Cerrar"
              >
                ×
              </button>
              <h3 className="text-lg font-semibold mb-4">
                {editingStore ? "Editar Tienda" : "Nueva Tienda"}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block mb-1 text-sm">Nombre de la tienda *</label>
                  <input
                    name="name"
                    placeholder=""
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm">Descripción de la tienda (opcional)</label>
                  <textarea
                    name="description"
                    placeholder=""
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    rows={3}
                  />
                </div>
                
                {/* Logo file input oculto + preview */}
                <div>
                  <label className="block mb-1 text-sm">Logo (opcional)</label>
                  <div className="space-y-2">
                    <div
                      onClick={triggerFileSelect}
                      className="cursor-pointer border-2 border-dashed rounded-md p-4 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                      style={{ minHeight: "120px" }}
                    >
                      {form.logo ? (
                        <div className="text-center">
                          <img
                            src={form.logo}
                            alt="Logo preview"
                            className="max-h-20 object-contain mx-auto mb-2"
                          />
                          <span className="text-xs text-gray-500">Click para cambiar la imagen</span>
                        </div>
                      ) : (
                        <div className="text-center">
                          <span className="text-gray-400 text-sm">Click para seleccionar una imagen</span>
                        </div>
                      )}
                    </div>
                    {form.logo && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClearImage}
                        className="w-full"
                      >
                        Eliminar imagen
                      </Button>
                    )}
                    <input 
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    type="button" 
                    onClick={() => { setModalOpen(false); setEditingStore(null); }}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Guardando..." : (editingStore ? "Guardar cambios" : "Crear tienda")}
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