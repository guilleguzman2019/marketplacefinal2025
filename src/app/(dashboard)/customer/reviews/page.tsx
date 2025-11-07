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
  Pencil,
  Trash,
  ChevronLeft,
  ChevronRight,
  Star,
  Search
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
  type Review,
  type ReviewFormData 
} from "@/app/actions/review/review";

import { useReviewsStore } from "@/store/useReviewsStore";

export default function ReviewsPage() {

  const reviews = useReviewsStore((s) => s.reviews);
  const updateReview = useReviewsStore((s) => s.updateReview);
  const deleteReview = useReviewsStore((s) => s.deleteReview);

  console.log(reviews);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [form, setForm] = useState<ReviewFormData>({ 
    rating: 5,
    comment: ""
  });
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  const { data: session } = useSession();

  

  const filtered = reviews.filter((review) =>
    review.product.title.toLowerCase().includes(filter.toLowerCase()) ||
    review.comment?.toLowerCase().includes(filter.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleEdit = (review: Review) => {
    setEditingReview(review);
    setForm({
      rating: review.rating,
      comment: review.comment || ""
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar esta reseña?")) return;
    
    await deleteReview(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingReview) {
        await updateReview(editingReview.id, form);
        setModalOpen(false);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error al guardar la reseña. Por favor, intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-300 text-gray-300"
            }`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">({rating})</span>
      </div>
    );
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <DashboardLayout role="CUSTOMER_OWNER">
        <div className="max-w-5xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando reseñas...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold">Mis Reseñas</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por producto..."
                className="border px-3 py-2 pl-10 text-sm rounded-md w-64"
                value={filter}
                onChange={(e) => { setFilter(e.target.value); setPage(1); }}
              />
            </div>
          </div>
        </div>

        <Card>
          <CardContent className="px-4">
            {reviews.length  === 0 ? (
              // 🔹 Mensaje si no hay tiendas
              <div className="text-center py-12">
                <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tenés reseñas todavía</h3>
                <p className="text-gray-500 mb-6">
                 Cuando hagas compras y dejes reseñas sobre los productos, aparecerán aquí para que puedas gestionarlas.
                </p>
              </div>
            ) : (
              <>
            <div className="overflow-x-auto w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-center">Producto</TableHead>
                    <TableHead className="text-center">Calificación</TableHead>
                    <TableHead className="text-center">Comentario</TableHead>
                    <TableHead className="text-center">Fecha</TableHead>
                    <TableHead className="text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell className="text-center">
                        <div className="flex items-center gap-3">
                          <img 
                            src={review.product.image} 
                            alt={review.product.title}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div className="text-left">
                            <div className="font-medium text-sm">
                              {review.product.title}
                            </div>
                            <div className="text-xs text-gray-500">
                              {review.product.store.name}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {renderStars(review.rating)}
                      </TableCell>
                      <TableCell className="text-center max-w-md">
                        {review.comment ? (
                          <div className="text-sm text-gray-700 line-clamp-2">
                            {review.comment}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Sin comentario</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-sm text-gray-500">
                        {formatDate(review.createdAt)}
                      </TableCell>
                      <TableCell className="text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-8 h-8 p-0">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(review)}>
                              <Pencil className="w-4 h-4 mr-2" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(review.id)}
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
                  Mostrando {(page - 1) * itemsPerPage + 1}-{Math.min(page * itemsPerPage, filtered.length)} de {filtered.length} reseña{filtered.length === 1 ? "" : "s"}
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

        {/* Modal de Edición */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => { setModalOpen(false); setEditingReview(null); }}
                aria-label="Cerrar"
              >
                ×
              </button>
              <h3 className="text-lg font-semibold mb-4">Editar Reseña</h3>
              
              {editingReview && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <img 
                      src={editingReview.product.image} 
                      alt={editingReview.product.title}
                      className="w-10 h-10 object-cover rounded"
                    />
                    <div>
                      <div className="font-medium text-sm">
                        {editingReview.product.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {editingReview.product.store.name}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Calificación</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, rating: star }))}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= form.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "fill-gray-300 text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {form.rating === 1 && "Muy malo"}
                    {form.rating === 2 && "Malo"}
                    {form.rating === 3 && "Regular"}
                    {form.rating === 4 && "Bueno"}
                    {form.rating === 5 && "Excelente"}
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-sm">Comentario</label>
                  <textarea
                    placeholder="Compartí tu experiencia con este producto..."
                    value={form.comment}
                    onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    rows={4}
                    maxLength={500}
                  />
                  <div className="text-xs text-gray-500 text-right mt-1">
                    {form.comment.length}/500 caracteres
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    type="button" 
                    onClick={() => { setModalOpen(false); setEditingReview(null); }}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Guardando..." : "Guardar cambios"}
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