"use client"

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
import {
  Plus,
  Pencil,
  Trash,
  ChevronLeft,
  ChevronRight,
  Eye,
  Barcode,
  X,
  Layers
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { ProductVariantsModal } from "@/components/product-variants-modal";
import { DashboardLayout } from "@/components/dashboard-layout";
import { MoreVertical } from "lucide-react";

import {
  generateSlug,
  type Product,
  type ProductFormData,
} from "@/app/actions/product/product";
import { uploadImage, deleteImage } from "@/app/actions/image/image";

import { useProductsStore } from "@/store/useProductsStore";
import { useStoresStore } from "@/store/useStoresStore";
import { useCategoriesStore } from "@/store/useCategoriesStore";

export default function ProductsPage() {
  
  const products = useProductsStore((s) => s.products);
  const createProduct = useProductsStore((s) => s.createProduct);
  const updateProduct = useProductsStore((s) => s.updateProduct);
  const deleteProduct = useProductsStore((s) => s.deleteProduct);

  const stores = useStoresStore((s) => s.stores);
  const categories = useCategoriesStore((s) => s.categories);

  // Estados para productos
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormData>({ 
    title: "", 
    slug: "",
    description: "", 
    priceCents: 0, 
    inStock: 0, 
    weightGrams: undefined,
    imagesJson: [],
    storeId: 0, 
    categoryId: undefined, 
    isActive: true 
  });

  // Estados para variantes
  const [variantsModalOpen, setVariantsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [variantForm, setVariantForm] = useState<ProductVariantFormData>({
    name: "",
    sku: "",
    priceCents: undefined,
    inStock: 0,
    attributes: {},
    imagesJson: [],
    isActive: true
  });
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);

  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const variantFileInputRef = useRef<HTMLInputElement>(null);

  const filtered = products.filter((p) =>
    p.title.toLowerCase().includes(filter.toLowerCase()) ||
    p.description.toLowerCase().includes(filter.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // Handlers para productos
  const handleOpenNew = () => {
    setEditingProduct(null);
    setForm({ 
      title: "", 
      slug: "",
      description: "", 
      priceCents: 0, 
      inStock: 0, 
      weightGrams: undefined,
      imagesJson: [],
      storeId: stores[0]?.id || 0, 
      categoryId: categories[0]?.id || undefined, 
      isActive: true 
    });
    setModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      title: product.title,
      slug: product.slug,
      description: product.description,
      priceCents: product.priceCents,
      inStock: product.inStock,
      weightGrams: product.weightGrams || undefined,
      imagesJson: product.imagesJson || [],
      storeId: product.storeId,
      categoryId: product.categoryId || undefined,
      isActive: product.isActive ?? true
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro que querés eliminar este producto?")) return;
    
    const productToDelete = products.find(product => product.id === id);
    if (productToDelete?.imagesJson) {
      for (const imageUrl of productToDelete.imagesJson) {
        await deleteImage(imageUrl);
      }
    }
    
    await deleteProduct(id);
  };

  // Handlers para variantes
  const handleOpenVariants = (product: Product) => {
    setSelectedProduct(product);
    setVariants(product.variants || []);
    setVariantsModalOpen(true);
  };

  const handleOpenNewVariant = () => {
    setEditingVariant(null);
    setVariantForm({
      name: "",
      sku: "",
      priceCents: selectedProduct?.priceCents || undefined,
      inStock: 0,
      attributes: {},
      imagesJson: [],
      isActive: true
    });
  };

  const handleEditVariant = (variant: ProductVariant) => {
    setEditingVariant(variant);
    setVariantForm({
      name: variant.name || "",
      sku: variant.sku || "",
      priceCents: variant.priceCents || undefined,
      inStock: variant.inStock,
      attributes: variant.attributes || {},
      imagesJson: variant.imagesJson || [],
      isActive: variant.isActive
    });
  };

  const handleSaveVariant = async () => {
    if (!selectedProduct) return;

    try {
      const uploadedImages: string[] = [];

      // Subir nuevas imágenes si es necesario
      for (const image of variantForm.imagesJson || []) {
        if (image.startsWith("data:image")) {
          const uploadedUrl = await uploadImage(image);
          uploadedImages.push(uploadedUrl);
        } else {
          uploadedImages.push(image);
        }
      }

      const variantData = {
        ...variantForm,
        imagesJson: uploadedImages
      };

      if (editingVariant) {
        // Actualizar variante existente
        const updatedVariants = variants.map(v => 
          v.id === editingVariant.id ? { ...v, ...variantData } : v
        );
        setVariants(updatedVariants);
        
        // Aquí deberías llamar a tu API para actualizar la variante
        // await updateProductVariant(editingVariant.id, variantData);
      } else {
        // Crear nueva variante
        const newVariant = {
          id: Date.now(), // ID temporal
          ...variantData,
          productId: selectedProduct.id,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        setVariants([...variants, newVariant]);
        
        // Aquí deberías llamar a tu API para crear la variante
        // await createProductVariant(selectedProduct.id, variantData);
      }

      // Limpiar formulario
      setVariantForm({
        name: "",
        sku: "",
        priceCents: selectedProduct?.priceCents || undefined,
        inStock: 0,
        attributes: {},
        imagesJson: [],
        isActive: true
      });
      setEditingVariant(null);
    } catch (error) {
      console.error("Error saving variant:", error);
      alert("Error al guardar la variante");
    }
  };

  const handleDeleteVariant = async (variantId: number) => {
    if (!confirm("¿Estás seguro que querés eliminar esta variante?")) return;
    
    // Eliminar imágenes si existen
    const variantToDelete = variants.find(v => v.id === variantId);
    if (variantToDelete?.imagesJson) {
      for (const imageUrl of variantToDelete.imagesJson) {
        await deleteImage(imageUrl);
      }
    }
    
    setVariants(variants.filter(v => v.id !== variantId));
    
    // Aquí deberías llamar a tu API para eliminar la variante
    // await deleteProductVariant(variantId);
  };

  const handleVariantFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const files = Array.from(e.target.files);
    const maxSize = 5 * 1024 * 1024;
    const invalidFiles = files.filter(file => 
      file.size > maxSize || !file.type.startsWith('image/')
    );

    if (invalidFiles.length > 0) {
      alert("Algunos archivos no son válidos. Solo se permiten imágenes menores a 5MB.");
      return;
    }

    const newImages: string[] = [];
    
    for (const file of files) {
      const reader = new FileReader();
      await new Promise((resolve) => {
        reader.onloadend = () => {
          newImages.push(reader.result as string);
          resolve(null);
        };
        reader.readAsDataURL(file);
      });
    }

    setVariantForm((f) => ({
      ...f,
      imagesJson: [...f.imagesJson || [], ...newImages].slice(0, 5)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const uploadedImages: string[] = [];

      for (const image of form.imagesJson || []) {
        if (image.startsWith("data:image")) {
          const uploadedUrl = await uploadImage(image);
          uploadedImages.push(uploadedUrl);
        } else {
          uploadedImages.push(image);
        }
      }

      const slug = form.slug || await generateSlug(form.title);

      const formData: ProductFormData = {
        ...form,
        slug,
        imagesJson: uploadedImages,
      };

      if (editingProduct) {
        const oldImages = editingProduct.imagesJson || [];
        const newImageUrls = uploadedImages.filter(img => !img.startsWith("data:image"));
        
        for (const oldImage of oldImages) {
          if (!newImageUrls.includes(oldImage)) {
            await deleteImage(oldImage);
          }
        }

        await updateProduct(editingProduct.id, formData);
      } else {
        await createProduct(formData);
      }

      setModalOpen(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error al guardar el producto. Por favor, intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const files = Array.from(e.target.files);
    const maxSize = 5 * 1024 * 1024;
    const invalidFiles = files.filter(file => 
      file.size > maxSize || !file.type.startsWith('image/')
    );

    if (invalidFiles.length > 0) {
      alert("Algunos archivos no son válidos. Solo se permiten imágenes menores a 5MB.");
      return;
    }

    const newImages: string[] = [];
    
    for (const file of files) {
      const reader = new FileReader();
      await new Promise((resolve) => {
        reader.onloadend = () => {
          newImages.push(reader.result as string);
          resolve(null);
        };
        reader.readAsDataURL(file);
      });
    }

    setForm((f) => ({
      ...f,
      imagesJson: [...f.imagesJson || [], ...newImages].slice(0, 5)
    }));
  };

  const removeImage = (index: number) => {
    setForm((f) => ({
      ...f,
      imagesJson: f.imagesJson.filter((_, i) => i !== index)
    }));
  };

  const removeVariantImage = (index: number) => {
    setVariantForm((f) => ({
      ...f,
      imagesJson: f.imagesJson.filter((_, i) => i !== index)
    }));
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const triggerVariantFileSelect = () => {
    variantFileInputRef.current?.click();
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(price);
  };

  if (loading) {
    return (
      <DashboardLayout role="CUSTOMER_OWNER">
        <div className="max-w-6xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando productos...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="CUSTOMER_OWNER">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Mis Productos</h2>
          <Button onClick={handleOpenNew} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nuevo Producto
          </Button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Filtrar por nombre"
            className="border px-3 py-2 text-sm rounded-md w-full md:w-64"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          />
        </div>

        <Card>
          <CardContent className="px-4">
            {products.length === 0 ? (
              <div className="text-center py-12">
                <Barcode className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tenés productos creadas</h3>
                <p className="text-gray-500 mb-6">
                  Creá tu primer producto para comenzar a venderlos.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center">Imagen</TableHead>
                        <TableHead className="text-center">Nombre</TableHead>
                        <TableHead className="text-center">Precio</TableHead>
                        <TableHead className="text-center">Stock</TableHead>
                        <TableHead className="text-center">Variantes</TableHead>
                        <TableHead className="text-center">Tienda</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginated.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="text-center !p-1">
                            {product.imagesJson && product.imagesJson.length > 0 ? (
                              <img 
                                src={product.imagesJson[0]} 
                                alt={product.title}
                                className="!w-15 !h-15 object-cover mx-auto rounded"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-200 rounded-full mx-auto flex items-center justify-center">
                                <span className="text-xs text-gray-500">Sin imagen</span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <div>
                              <div className="font-medium">{product.title}</div>
                              <div className="text-sm text-gray-500 truncate max-w-xs">
                                {product.description}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-semibold">
                            {formatPrice(product.priceCents)}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              product.inStock > 10 ? 'bg-green-100 text-green-800' :
                              product.inStock > 0 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {product.inStock} unidades
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenVariants(product)}
                              className=""
                            >
                              <Layers className="w-4 h-4" />
                              {product.variants?.length || 0}
                            </Button>
                          </TableCell>
                          <TableCell className="text-center">
                            {stores.find(s => s.id === product.storeId)?.name || '-'}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              product.isActive 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {product.isActive ? 'Activo' : 'Inactivo'}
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
                                <DropdownMenuItem onClick={() => handleEdit(product)}>
                                  <Pencil className="w-4 h-4 mr-2" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleOpenVariants(product)}>
                                  <Layers className="w-4 h-4 mr-2" /> Variantes
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleEdit(product)}>
                                  <Eye className="w-4 h-4 mr-2" /> Ver
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(product.id)}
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
                      Mostrando {(page - 1) * itemsPerPage + 1}-{Math.min(page * itemsPerPage, filtered.length)} de {filtered.length} producto{filtered.length === 1 ? "" : "s"}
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

        {/* Modal de Producto */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
                onClick={() => { setModalOpen(false); setEditingProduct(null); }}
                aria-label="Cerrar"
              >
                ×
              </button>
              <h3 className="text-lg font-semibold mb-4">
                {editingProduct ? "Editar Producto" : "Nuevo Producto"}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1 text-sm">Nombre del producto *</label>
                    <input
                      name="name"
                      placeholder="Nombre del producto"
                      required
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block mb-1 text-sm">Precio *</label>
                    <input
                        type="number"
                        min="0"
                        required
                        value={form.priceCents}
                        onChange={(e) => setForm((f) => ({
                          ...f,
                          priceCents: parseInt(e.target.value)
                        }))}
                        placeholder="0.00"
                        className="w-full px-3 py-2 border rounded-md text-sm"
                      />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-sm">Descripción</label>
                  <textarea
                    name="description"
                    placeholder="Descripción del producto"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block mb-1 text-sm">Stock *</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      required
                      value={form.inStock}
                      onChange={(e) => setForm((f) => ({ ...f, inStock: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-sm">Tienda *</label>
                    <select
                      required
                      value={form.storeId}
                      onChange={(e) => setForm((f) => ({ ...f, storeId: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="">Seleccionar tienda</option>
                      {stores.map(store => (
                        <option key={store.id} value={store.id}>
                          {store.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 text-sm">Categoría *</label>
                    <select
                      required
                      value={form.categoryId}
                      onChange={(e) => setForm((f) => ({ ...f, categoryId: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="">Seleccionar categoría</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-sm">Peso (en gramos)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="2000 grs"
                    value={form.weightGrams || ""}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        weightGrams: e.target.value ? parseInt(e.target.value) : undefined,
                      }))
                    }
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>

                {/* Imágenes */}
                <div>
                  <label className="block mb-1 text-sm">Imágenes del producto (máximo 5)</label>
                  <div className="space-y-2">
                    <div
                      onClick={triggerFileSelect}
                      className="cursor-pointer border-2 border-dashed rounded-md p-4 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="text-center">
                        <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-gray-400 text-sm">Click para agregar imágenes</span>
                      </div>
                    </div>
                    
                    {/* Preview de imágenes */}
                    {form.imagesJson?.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                        {form.imagesJson.map((image, index) => (
                          <div key={index} className="relative">
                            <img
                              src={image}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-20 object-cover rounded"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <input 
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={form.isActive}
                    onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="isActive" className="text-sm">
                    Producto activo
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    type="button" 
                    onClick={() => { setModalOpen(false); setEditingProduct(null); }}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Guardando..." : (editingProduct ? "Guardar cambios" : "Crear producto")}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Variantes */}
      {selectedProduct && (
        <ProductVariantsModal
            product={selectedProduct}
            isOpen={variantsModalOpen}
            onClose={() => { 
              setVariantsModalOpen(false); 
              setSelectedProduct(null); 
            }}
          />
      )}
      </div>
    </DashboardLayout>
  );
}