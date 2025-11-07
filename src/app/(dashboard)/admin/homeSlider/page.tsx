// components/admin/header-sliders-client.tsx
"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MoreVertical, Plus, ChevronLeft, ChevronRight, Image, Eye, Pencil, Trash, X, Upload } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  getHeaderSliders, 
  createHeaderSlider, 
  updateHeaderSlider, 
  deleteHeaderSlider,
  type HeaderSliderFormData 
} from "@/app/actions/headerSliders/headerSliders";

type HeaderSlider = {
  id: number;
  title: string;
  subtitle: string | null;
  image: string;
  buttonText: string | null;
  buttonLink: string | null;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export default function AdminHeaderSlidersPage() {
  const [sliders, setSliders] = useState<HeaderSlider[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlider, setEditingSlider] = useState<HeaderSlider | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewingSlider, setViewingSlider] = useState<HeaderSlider | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [form, setForm] = useState<HeaderSliderFormData>({
    title: "",
    subtitle: "",
    image: "",
    buttonText: "",
    buttonLink: "",
    active: true,
    order: 0
  });

  useEffect(() => {
    loadSliders();
  }, []);

  const loadSliders = async () => {
    try {
      setLoading(true);
      const result = await getHeaderSliders();
      
      if (result.success) {
        setSliders(result.data || []);
      } else {
        console.error("Error loading sliders:", result.error);
        alert(result.error || "Error al cargar los sliders");
      }
    } catch (error) {
      console.error("Error loading sliders:", error);
      alert("Error al cargar los sliders");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNew = () => {
    setEditingSlider(null);
    setForm({
      title: "",
      subtitle: "",
      image: "",
      buttonText: "",
      buttonLink: "",
      active: true,
      order: sliders.length > 0 ? Math.max(...sliders.map(s => s.order)) + 1 : 1
    });
    setImagePreview(null);
    setModalOpen(true);
  };

  const handleEdit = (slider: HeaderSlider) => {
    setEditingSlider(slider);
    setForm({
      title: slider.title,
      subtitle: slider.subtitle || "",
      image: slider.image,
      buttonText: slider.buttonText || "",
      buttonLink: slider.buttonLink || "",
      active: slider.active,
      order: slider.order
    });
    setImagePreview(slider.image);
    setModalOpen(true);
  };

  const handleView = (slider: HeaderSlider) => {
    setViewingSlider(slider);
    setViewModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar este slider?")) return;
    
    try {
      const result = await deleteHeaderSlider(id);
      
      if (result.success) {
        await loadSliders();
        alert(result.message);
      } else {
        alert(result.error || "Error al eliminar el slider");
      }
    } catch (error) {
      console.error("Error deleting slider:", error);
      alert("Error al eliminar el slider");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setForm(f => ({ ...f, image: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let result;

      if (editingSlider) {
        result = await updateHeaderSlider(editingSlider.id, form);
      } else {
        result = await createHeaderSlider(form);
      }

      if (result.success) {
        setModalOpen(false);
        await loadSliders();
      } else {
        alert(result.error || "Error al guardar el slider");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error al guardar el slider");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (active: boolean) => {
    return active ? (
      <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
        Activo
      </span>
    ) : (
      <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
        Inactivo
      </span>
    );
  };

  if (loading) {
    return (
      <DashboardLayout role="ADMIN">
        <div className="max-w-6xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando sliders...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Sliders del Header</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nuevo Slider
          </Button>
        </div>

        <Card>
          <CardContent className="px-4">
            {sliders.length === 0 ? (
              <div className="text-center py-12">
                <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay sliders configurados
                </h3>
                <p className="text-gray-500 mb-6">
                  Creá tu primer slider para el header del sitio.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Orden</TableHead>
                        <TableHead className="text-center">Imagen</TableHead>
                        <TableHead className="text-center">Título</TableHead>
                        <TableHead className="text-center">Botón</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sliders.map((slider) => (
                        <TableRow key={slider.id}>
                          <TableCell className="text-center font-medium">
                            <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                              {slider.order}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            {slider.image ? (
                              <img 
                                src={slider.image} 
                                alt={slider.title}
                                className="w-16 h-10 object-cover rounded mx-auto"
                              />
                            ) : (
                              <div className="w-16 h-10 bg-gray-200 rounded flex items-center justify-center mx-auto">
                                <Image className="w-4 h-4 text-gray-400" />
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <div>
                              <div className="font-medium">{slider.title}</div>
                              {slider.subtitle && (
                                <div className="text-sm text-gray-500">{slider.subtitle}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            {slider.buttonText ? (
                              <div>
                                <div>{slider.buttonText}</div>
                                <div className="text-xs">{slider.buttonLink}</div>
                              </div>
                            ) : (
                              'Sin botón'
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {getStatusBadge(slider.active)}
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-8 h-8 p-0">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(slider)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleView(slider)}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ver
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDelete(slider.id)}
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

                {sliders.length > 5 && (
                  <div className="flex items-center justify-between px-4 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      Mostrando 1-{Math.min(5, sliders.length)} de {sliders.length} slider{sliders.length === 1 ? '' : 's'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" disabled={true}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button size="sm" className="bg-primary text-white px-3 py-1 rounded-md text-sm font-medium">
                        1
                      </Button>
                      <Button variant="outline" size="sm" disabled={true}>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Modal para Crear/Editar */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h3 className="text-lg font-semibold mb-4">
                {editingSlider ? "Editar Slider" : "Nuevo Slider"}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title" className="block mb-1 text-sm">Título *</Label>
                    <Input
                      id="title"
                      type="text"
                      placeholder="Título del slider"
                      required
                      value={form.title}
                      onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="order" className="block mb-1 text-sm">Orden *</Label>
                    <Input
                      id="order"
                      type="number"
                      min="1"
                      required
                      value={form.order}
                      onChange={(e) => setForm(f => ({ ...f, order: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subtitle" className="block mb-1 text-sm">Subtítulo</Label>
                  <Textarea
                    id="subtitle"
                    placeholder="Subtítulo opcional..."
                    value={form.subtitle}
                    onChange={(e) => setForm(f => ({ ...f, subtitle: e.target.value }))}
                    className="w-full"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="buttonText" className="block mb-1 text-sm">Texto del Botón</Label>
                    <Input
                      id="buttonText"
                      type="text"
                      placeholder="Ej: Comprar ahora"
                      value={form.buttonText}
                      onChange={(e) => setForm(f => ({ ...f, buttonText: e.target.value }))}
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="buttonLink" className="block mb-1 text-sm">URL del Botón</Label>
                    <Input
                      id="buttonLink"
                      type="url"
                      placeholder="https://..."
                      value={form.buttonLink}
                      onChange={(e) => setForm(f => ({ ...f, buttonLink: e.target.value }))}
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="image" className="block mb-1 text-sm">Imagen *</Label>
                  <div className="space-y-2">
                    <div className="border-2 border-dashed rounded-md p-4">
                      <input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <label htmlFor="image" className="cursor-pointer flex flex-col items-center justify-center">
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">
                          Click para subir imagen
                        </span>
                      </label>
                    </div>
                    
                    {imagePreview && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-2">Vista previa:</p>
                        <img 
                          src={imagePreview} 
                          alt="Preview" 
                          className="w-full h-32 object-cover rounded"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={form.active}
                    onCheckedChange={(checked) => setForm(f => ({ ...f, active: checked }))}
                  />
                  <Label htmlFor="active" className="text-sm">
                    Slider activo
                  </Label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Guardando..." : (editingSlider ? "Guardar cambios" : "Crear slider")}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal para Ver */}
        {viewModalOpen && viewingSlider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl relative">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => setViewModalOpen(false)}
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h3 className="text-lg font-semibold mb-4">Ver Slider</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="block mb-1 text-sm font-medium">Título</Label>
                    <p className="text-sm p-2 bg-gray-50 rounded">{viewingSlider.title}</p>
                  </div>
                  <div>
                    <Label className="block mb-1 text-sm font-medium">Orden</Label>
                    <p className="text-sm p-2 bg-gray-50 rounded">{viewingSlider.order}</p>
                  </div>
                </div>

                {viewingSlider.subtitle && (
                  <div>
                    <Label className="block mb-1 text-sm font-medium">Subtítulo</Label>
                    <p className="text-sm p-2 bg-gray-50 rounded">{viewingSlider.subtitle}</p>
                  </div>
                )}

                <div>
                  <Label className="block mb-1 text-sm font-medium">Imagen</Label>
                  <img 
                    src={viewingSlider.image} 
                    alt={viewingSlider.title}
                    className="w-full h-48 object-cover rounded"
                  />
                </div>

                {(viewingSlider.buttonText || viewingSlider.buttonLink) && (
                  <div className="grid grid-cols-2 gap-4">
                    {viewingSlider.buttonText && (
                      <div>
                        <Label className="block mb-1 text-sm font-medium">Texto del Botón</Label>
                        <p className="text-sm p-2 bg-gray-50 rounded">{viewingSlider.buttonText}</p>
                      </div>
                    )}
                    {viewingSlider.buttonLink && (
                      <div>
                        <Label className="block mb-1 text-sm font-medium">URL del Botón</Label>
                        <p className="text-sm p-2 bg-gray-50 rounded break-all">{viewingSlider.buttonLink}</p>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <Label className="block mb-1 text-sm font-medium">Estado</Label>
                  {getStatusBadge(viewingSlider.active)}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setViewModalOpen(false)}
                  >
                    Cerrar
                  </Button>
                  <Button onClick={() => {
                    setViewModalOpen(false);
                    handleEdit(viewingSlider);
                  }}>
                    Editar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}