"use client";

import { useSession } from "next-auth/react";
import type { Category } from "@prisma/client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Plus, Pencil, Trash, ChevronLeft, ChevronRight, Eye, Folder, X, MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { DashboardLayout } from "@/components/dashboard-layout";
import { createCategoryAction, updateCategoryAction, deleteCategoryAction, getCategoryStats } from "@/app/actions/category/category";

type Product = {
  id: number
  storeId: number
  title: string
  slug: string
  description: string
  priceCents: number
  currency: string
  inStock: number
  isActive: boolean
  weightGrams: number | null
  lengthCm: number | null
  widthCm: number | null
  heightCm: number | null
  imagesJson: string[]
  categoryId: number | null
  createdAt: string | Date
  updatedAt: string | Date
}

type CategoryWithProducts = {
  id: number
  name: string
  slug: string
  image: string | null
  products: Product[]
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "" });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const itemsPerPage = 5;

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await getCategoryStats();
      console.log(categoriesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Error loading categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingCategory) {
        // Para editar, solo enviamos el nombre
        await updateCategoryAction(editingCategory.id, { name: form.name });
      } else {
        // Para crear nuevo, solo enviamos el nombre
        await createCategoryAction({ name: form.name });
      }
      setModalOpen(false);
      await loadCategories();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al guardar la categoría. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar esta categoría?")) return;
    
    try {
      await deleteCategoryAction(id);
      await loadCategories();
    } catch (error) {
      alert(error instanceof Error ? error.message : "No se pudo eliminar la categoría");
    }
  };

  const filtered = categories.filter((c) => 
    c.name.toLowerCase().includes(filter.toLowerCase()) || 
    c.slug.toLowerCase().includes(filter.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleOpenNew = () => {
    setEditingCategory(null);
    setForm({ name: "" });
    setModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setForm({ name: category.name });
    setModalOpen(true);
  };

  if (loading) {
    return (
      <DashboardLayout role="ADMIN">
        <div className="max-w-6xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando categorías...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Categorías</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nueva Categoría
          </Button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Filtrar por nombre o slug"
            className="border px-3 py-2 text-sm rounded-md w-full md:w-64"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <Card>
          <CardContent className="px-4">
            {categories.length === 0 ? (
              <div className="text-center py-12">
                <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No tenés categorías creadas
                </h3>
                <p className="text-gray-500 mb-6">
                  Creá tu primera categoría para organizar tus productos.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Nombre</TableHead>
                        <TableHead className="text-center">Slug</TableHead>
                        <TableHead className="text-center">Productos</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginated.map((category) => (
                        <TableRow key={category.id}>
                          <TableCell className="text-center font-medium">
                            {category.name}
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            {category.slug}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                              {category.products?.length ?? 0} productos
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-8 h-8 p-0">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(category)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(category.id)}
                                  className="text-red-600"
                                >
                                  <Trash className="w-4 h-4 mr-2" />
                                  Eliminar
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
                      {Math.min(page * itemsPerPage, filtered.length)} de {filtered.length}{" "}
                      categoría{filtered.length === 1 ? "" : "s"}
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
                onClick={() => {
                  setModalOpen(false);
                  setEditingCategory(null);
                }}
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h3 className="text-lg font-semibold mb-4">
                {editingCategory ? "Editar Categoría" : "Nueva Categoría"}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block mb-1 text-sm">Nombre de la categoría *</label>
                  <input
                    type="text"
                    placeholder="Nombre de la categoría"
                    required
                    value={form.name}
                    onChange={(e) => {
                      setForm({ name: e.target.value });
                    }}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      setEditingCategory(null);
                    }}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Guardando..." : (editingCategory ? "Guardar cambios" : "Crear categoría")}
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