// components/admin/home-sections-client.tsx
"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MoreVertical, Plus, Eye, Pencil, Trash, X, Sliders, Grid, Upload } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  getHomeSections, 
  createHomeSection, 
  updateHomeSection, 
  deleteHomeSection,
  getCategories,
  type HomeSectionFormData 
} from "@/app/actions/homeSection/homeSection";

import { HomeSection, Category } from "@/types/database";


export default function AdminHomeSectionsPage() {
  const [sections, setSections] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<HomeSection | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [form, setForm] = useState<HomeSectionFormData>({
    type: "PRODUCT_SLIDER",
    title: "",
    subtitle: "",
    order: 1,
    active: true,
    productType: "BEST_SELLERS",
    categoryId: undefined,
    promotionImages: [],
    promotionLinks: []
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sectionsResult, categoriesResult] = await Promise.all([
        getHomeSections(),
        getCategories()
      ]);
      
      if (sectionsResult.success) {
        setSections(sectionsResult.data || []);
      } else {
        console.error("Error loading sections:", sectionsResult.error);
      }
      
      if (categoriesResult.success) {
        setCategories(categoriesResult.data || []);
      } else {
        console.error("Error loading categories:", categoriesResult.error);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNew = () => {
    setEditingSection(null);
    setForm({
      type: "PRODUCT_SLIDER",
      title: "",
      subtitle: "",
      order: sections.length > 0 ? Math.max(...sections.map(s => s.order)) + 1 : 1,
      active: true,
      productType: "BEST_SELLERS",
      categoryId: undefined,
      promotionImages: [],
      promotionLinks: []
    });
    setImagePreviews([]);
    setModalOpen(true);
  };

  const handleEdit = (section: HomeSection) => {
    setEditingSection(section);
    
    // Cargar imágenes existentes para PROMOTION_GRID
    let promotionImages: string[] = [];
    let promotionLinks: string[] = [];
    let previews: string[] = [];

    if (section.type === "PROMOTION_GRID" && section.config) {
      promotionImages = section.config.images || [];
      promotionLinks = section.config.links || [];
      previews = promotionImages;
    }

    setForm({
      type: section.type,
      title: section.title,
      subtitle: section.subtitle || "",
      order: section.order,
      active: section.active,
      productType: section.productType || "BEST_SELLERS",
      categoryId: section.categoryId || undefined,
      promotionImages,
      promotionLinks
    });
    
    setImagePreviews(previews);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar esta sección?")) return;
    
    try {
      const result = await deleteHomeSection(id);
      
      if (result.success) {
        await loadData();
        alert(result.message);
      } else {
        alert(result.error || "Error al eliminar la sección");
      }
    } catch (error) {
      console.error("Error deleting section:", error);
      alert("Error al eliminar la sección");
    }
  };

  const handleImageUpload = (files: FileList) => {
    const newPreviews: string[] = [];
    const newImages: string[] = [...(form.promotionImages || [])];
    const newLinks: string[] = [...(form.promotionLinks || [])];

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        newPreviews.push(base64);
        newImages.push(base64);
        newLinks.push("");
        
        if (newPreviews.length === files.length) {
          setImagePreviews(prev => [...prev, ...newPreviews]);
          setForm(f => ({ 
            ...f, 
            promotionImages: newImages,
            promotionLinks: newLinks
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setForm(f => ({
      ...f, 
      promotionImages: f.promotionImages?.filter((_, i) => i !== index) || [],
      promotionLinks: f.promotionLinks?.filter((_, i) => i !== index) || []
    }));
  };

  const handlePromotionLinkChange = (index: number, link: string) => {
    setForm(f => ({
      ...f,
      promotionLinks: f.promotionLinks?.map((l, i) => i === index ? link : l) || []
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let result;

      if (editingSection) {
        result = await updateHomeSection(editingSection.id, form);
      } else {
        result = await createHomeSection(form);
      }

      if (result.success) {
        setModalOpen(false);
        await loadData();
        alert(result.message);
      } else {
        alert(result.error || "Error al guardar la sección");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error al guardar la sección");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeBadge = (type: string) => {
    return type === "PRODUCT_SLIDER" ? (
      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 flex items-center gap-1 justify-center">
        <Sliders className="w-3 h-3" />
        Slider
      </span>
    ) : (
      <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 flex items-center gap-1 justify-center">
        <Grid className="w-3 h-3" />
        Grid
      </span>
    );
  };

  const getProductTypeBadge = (productType: string | null) => {
    const types = {
      "BEST_SELLERS": { label: "Más Vendidos", color: "bg-purple-100 text-purple-800" },
      "ON_SALE": { label: "En Oferta", color: "bg-red-100 text-red-800" },
      "FEATURED": { label: "Destacados", color: "bg-yellow-100 text-yellow-800" },
      "CATEGORY": { label: "Categoría", color: "bg-indigo-100 text-indigo-800" }
    };
    
    const type = productType as keyof typeof types;
    
    return type && types[type] ? (
      <span className={`px-2 py-1 rounded-full text-xs ${types[type].color}`}>
        {types[type].label}
      </span>
    ) : null;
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
        <div className="max-w-5xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando secciones...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Secciones del Home</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nueva Sección
          </Button>
        </div>

        <Card>
          <CardContent className="px-4">
            {sections.length === 0 ? (
              <div className="text-center py-12">
                <Sliders className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay secciones configuradas
                </h3>
                <p className="text-gray-500 mb-6">
                  Creá tu primera sección para el home del sitio.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Orden</TableHead>
                        <TableHead className="text-center">Tipo</TableHead>
                        <TableHead className="text-center">Título</TableHead>
                        <TableHead className="text-center">Tipo de Productos</TableHead>
                        <TableHead className="text-center">Categoría</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sections.map((section) => (
                        <TableRow key={section.id}>
                          <TableCell className="text-center font-medium">
                            <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                              {section.order}
                            </span>
                          </TableCell>
                          <TableCell className="text-center text-center">
                            {getTypeBadge(section.type)}
                          </TableCell>
                          <TableCell className="text-center">
                            <div>
                              <div className="font-medium">{section.title}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {getProductTypeBadge(section.productType)}
                          </TableCell>
                          <TableCell className="text-center text-sm text-gray-500">
                            {section.category?.name || '-'}
                          </TableCell>
                          <TableCell className="text-center">
                            {getStatusBadge(section.active)}
                          </TableCell>
                          <TableCell className="text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-8 h-8 p-0">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(section)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDelete(section.id)}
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
              </>
            )}
          </CardContent>
        </Card>

        {/* Modal para Crear/Editar */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-4xl relative max-h-[90vh] overflow-y-auto">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h3 className="text-lg font-semibold mb-4">
                {editingSection ? "Editar Sección" : "Nueva Sección"}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type" className="block mb-1 text-sm">Tipo de Sección *</Label>
                    <select
                      id="type"
                      required
                      value={form.type}
                      onChange={(e) => {
                        const newType = e.target.value as "PRODUCT_SLIDER" | "PROMOTION_GRID";
                        setForm(f => ({ 
                          ...f, 
                          type: newType,
                          // Resetear campos específicos al cambiar tipo
                          productType: newType === "PRODUCT_SLIDER" ? "BEST_SELLERS" : undefined,
                          categoryId: undefined,
                          promotionImages: newType === "PROMOTION_GRID" ? f.promotionImages : [],
                          promotionLinks: newType === "PROMOTION_GRID" ? f.promotionLinks : []
                        }));
                        if (newType === "PRODUCT_SLIDER") {
                          setImagePreviews([]);
                        }
                      }}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="PRODUCT_SLIDER">Slider de Productos</option>
                      <option value="PROMOTION_GRID">Grid de Promociones</option>
                    </select>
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
                  <Label htmlFor="title" className="block mb-1 text-sm">Título *</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="Título de la sección"
                    required
                    value={form.title}
                    onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full"
                  />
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

                {form.type === "PRODUCT_SLIDER" && (
                  <>
                    <div>
                      <Label htmlFor="productType" className="block mb-1 text-sm">Tipo de Productos *</Label>
                      <select
                        id="productType"
                        required
                        value={form.productType}
                        onChange={(e) => setForm(f => ({ 
                          ...f, 
                          productType: e.target.value as "BEST_SELLERS" | "ON_SALE" | "FEATURED" | "CATEGORY",
                          categoryId: e.target.value !== "CATEGORY" ? undefined : f.categoryId
                        }))}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      >
                        <option value="BEST_SELLERS">Más Vendidos</option>
                        <option value="ON_SALE">En Oferta</option>
                        <option value="FEATURED">Destacados</option>
                        <option value="CATEGORY">Por Categoría</option>
                      </select>
                    </div>

                    {form.productType === "CATEGORY" && (
                      <div>
                        <Label htmlFor="categoryId" className="block mb-1 text-sm">Categoría *</Label>
                        <select
                          id="categoryId"
                          required
                          value={form.categoryId || ""}
                          onChange={(e) => setForm(f => ({ ...f, categoryId: e.target.value ? parseInt(e.target.value) : undefined }))}
                          className="w-full p-2 border border-gray-300 rounded-md"
                        >
                          <option value="">Seleccionar categoría</option>
                          {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}

                {form.type === "PROMOTION_GRID" && (
                  <div>
                    <Label className="block mb-1 text-sm">Imágenes de Promoción *</Label>
                    <div className="space-y-4">
                      {/* Upload de imágenes */}
                      <div className="border-2 border-dashed border-gray-300 rounded-md p-4">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
                          className="hidden"
                          id="promotion-images"
                        />
                        <label htmlFor="promotion-images" className="cursor-pointer flex flex-col items-center justify-center">
                          <Upload className="w-8 h-8 text-gray-400 mb-2" />
                          <span className="text-sm text-gray-500">
                            Click para subir imágenes (múltiples)
                          </span>
                        </label>
                      </div>

                      {/* Previews de imágenes */}
                      {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative border rounded-lg p-2">
                              <img 
                                src={preview} 
                                alt={`Promoción ${index + 1}`}
                                className="w-full h-32 object-cover rounded"
                              />
                              <Input
                                type="url"
                                placeholder="URL de destino (opcional)"
                                value={form.promotionLinks?.[index] || ""}
                                onChange={(e) => handlePromotionLinkChange(index, e.target.value)}
                                className="mt-2 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={form.active}
                    onCheckedChange={(checked) => setForm(f => ({ ...f, active: checked }))}
                  />
                  <Label htmlFor="active" className="text-sm">
                    Sección activa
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
                    {isSubmitting ? "Guardando..." : (editingSection ? "Guardar cambios" : "Crear sección")}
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