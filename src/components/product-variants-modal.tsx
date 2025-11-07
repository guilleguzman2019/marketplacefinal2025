// components/product-variants-modal.tsx
"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Pencil,
  Trash,
  Plus,
  X,
  Layers
} from "lucide-react";

import type { Product, ProductVariant, ProductVariantFormData } from "@/app/actions/product/productVariant";
import { uploadImage, deleteImage } from "@/app/actions/image/image";
import { useProductVariantStore } from "@/store/useProductsVariantStore";

interface ProductVariantsModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export function ProductVariantsModal({ product, isOpen, onClose }: ProductVariantsModalProps) {
  const { variants, createVariant, updateVariant, deleteVariant, setVariants } = useProductVariantStore();
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [variantForm, setVariantForm] = useState<ProductVariantFormData>({
    productId: product.id,
    name: "",
    sku: "",
    priceCents: product.priceCents,
    inStock: 0,
    attributes: {},
    images: [],
    isActive: true
  });

  const variantFileInputRef = useRef<HTMLInputElement>(null);

  // Cargar variantes cuando se abre el modal
  useState(() => {
    if (isOpen && product.variants) {
      setVariants(product.variants);
    }
  });

  const handleOpenNewVariant = () => {
    setEditingVariant(null);
    setVariantForm({
      productId: product.id,
      name: "",
      sku: "",
      priceCents: product.priceCents,
      inStock: 0,
      attributes: {},
      images: [],
      isActive: true
    });
  };

  const handleEditVariant = (variant: ProductVariant) => {
    setEditingVariant(variant);
    setVariantForm({
      productId: product.id,
      name: variant.name || "",
      sku: variant.sku || "",
      priceCents: variant.priceCents || product.priceCents,
      inStock: variant.inStock || 0,
      attributes: variant.attributes || {},
      images: variant.images || [],
      isActive: variant.isActive ?? true
    });
  };

  const handleSaveVariant = async () => {
    if (!product) return;

    try {
      const uploadedImages: string[] = [];

      // Subir nuevas imágenes si es necesario
      for (const image of variantForm.images || []) {
        if (image.startsWith("data:image")) {
          const uploadedUrl = await uploadImage(image);
          uploadedImages.push(uploadedUrl);
        } else {
          uploadedImages.push(image);
        }
      }

      const variantData = {
        ...variantForm,
        images: uploadedImages
      };

      if (editingVariant) {
        await updateVariant(editingVariant.id, variantData);
      } else {
        await createVariant(variantData);
      }

      // Limpiar formulario
      setVariantForm({
        productId: product.id,
        name: "",
        sku: "",
        priceCents: product.priceCents,
        inStock: 0,
        attributes: {},
        images: [],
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
    
    const variantToDelete = variants.find(v => v.id === variantId);
    if (variantToDelete?.images) {
      for (const imageUrl of variantToDelete.images) {
        await deleteImage(imageUrl);
      }
    }
    
    await deleteVariant(variantId);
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
      images: [...f.images || [], ...newImages].slice(0, 5)
    }));
  };

  const removeVariantImage = (index: number) => {
    setVariantForm((f) => ({
      ...f,
      images: f.images.filter((_, i) => i !== index)
    }));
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-4xl relative max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-800"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>
        <h3 className="text-lg font-semibold mb-4">
          Variantes de: {product.title}
        </h3>

        {/* Formulario de Variante */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h4 className="font-medium mb-3">
            {editingVariant ? "Editar Variante" : "Nueva Variante"}
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label htmlFor="variant-name" className="block mb-1 text-sm">
                Nombre de la variante *
              </Label>
              <Input
                id="variant-name"
                placeholder="Ej: Rojo / M"
                required
                value={variantForm.name}
                onChange={(e) => setVariantForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="variant-sku" className="block mb-1 text-sm">
                SKU
              </Label>
              <Input
                id="variant-sku"
                placeholder="Código SKU"
                value={variantForm.sku}
                onChange={(e) => setVariantForm(f => ({ ...f, sku: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="variant-price" className="block mb-1 text-sm">
                Precio (opcional)
              </Label>
              <Input
                id="variant-price"
                type="number"
                min="0"
                placeholder={formatPrice(product.priceCents)}
                value={variantForm.priceCents || ""}
                onChange={(e) => setVariantForm(f => ({ 
                  ...f, 
                  priceCents: e.target.value ? parseInt(e.target.value) : undefined 
                }))}
              />
              <span className="text-xs text-gray-500">
                Precio base: {formatPrice(product.priceCents)}
                {variantForm.priceCents && ` | Esta variante: ${formatPrice(variantForm.priceCents)}`}
              </span>
            </div>
            
            <div>
              <Label htmlFor="variant-stock" className="block mb-1 text-sm">
                Stock *
              </Label>
              <Input
                id="variant-stock"
                type="number"
                min="0"
                placeholder="0"
                required
                value={variantForm.inStock}
                onChange={(e) => setVariantForm(f => ({ 
                  ...f, 
                  inStock: parseInt(e.target.value) || 0 
                }))}
              />
            </div>
          </div>

          {/* Atributos dinámicos */}
          <div className="mb-4">
            <Label className="block mb-2 text-sm font-medium">
              Atributos de la variante
            </Label>
            <p className="text-xs text-gray-500 mb-3">
              Agregá características específicas como color, talle, material, etc.
            </p>
            
            <div className="space-y-3">
              <div className="flex gap-2 items-start">
                <div className="flex-1">
                  <Input
                    type="text"
                    placeholder="Nombre del atributo (ej: color)"
                    id="attrKey"
                  />
                </div>
                <div className="flex-1">
                  <Input
                    type="text"
                    placeholder="Valor (ej: Rojo)"
                    id="attrValue"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-shrink-0"
                  onClick={() => {
                    const keyInput = document.getElementById('attrKey') as HTMLInputElement;
                    const valueInput = document.getElementById('attrValue') as HTMLInputElement;
                    
                    if (keyInput.value.trim() && valueInput.value.trim()) {
                      const key = keyInput.value.trim();
                      const value = valueInput.value.trim();
                      
                      setVariantForm(f => ({
                        ...f,
                        attributes: {
                          ...f.attributes,
                          [key]: value
                        }
                      }));
                      
                      // Limpiar inputs
                      keyInput.value = '';
                      valueInput.value = '';
                    }
                  }}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Mostrar atributos actuales */}
              {variantForm.attributes && Object.keys(variantForm.attributes).length > 0 && (
                <div className="border rounded-lg p-3 bg-white">
                  <h5 className="text-sm font-medium mb-2">Atributos agregados:</h5>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(variantForm.attributes).map(([key, value]) => (
                      <div 
                        key={key} 
                        className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm border border-blue-200"
                      >
                        <span className="font-medium">{key}:</span>
                        <span>{value as string}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newAttributes = { ...variantForm.attributes };
                            delete newAttributes[key];
                            setVariantForm(f => ({ ...f, attributes: newAttributes }));
                          }}
                          className="text-red-500 hover:text-red-700 ml-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Imágenes de variante */}
          <div className="mb-4">
            <Label className="block mb-1 text-sm">
              Imágenes de la variante (máximo 5)
            </Label>
            <div className="space-y-2">
              <div
                onClick={triggerVariantFileSelect}
                className="cursor-pointer border-2 border-dashed rounded-md p-4 flex items-center justify-center bg-white hover:bg-gray-50 transition-colors"
              >
                <div className="text-center">
                  <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <span className="text-gray-500 text-sm">Click para agregar imágenes</span>
                </div>
              </div>
              
              {/* Preview de imágenes */}
              {variantForm.images?.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {variantForm.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Preview variante ${index + 1}`}
                        className="w-full h-20 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <input 
                ref={variantFileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleVariantFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 mb-4">
            <Checkbox
              id="variant-active"
              checked={variantForm.isActive}
              onCheckedChange={(checked) => 
                setVariantForm(f => ({ ...f, isActive: checked as boolean }))
              }
            />
            <Label htmlFor="variant-active" className="text-sm">
              Variante activa
            </Label>
          </div>

          <div className="flex justify-end gap-2">
            {editingVariant && (
              <Button 
                variant="outline" 
                onClick={handleOpenNewVariant}
              >
                Cancelar
              </Button>
            )}
            <Button onClick={handleSaveVariant}>
              {editingVariant ? "Actualizar Variante" : "Agregar Variante"}
            </Button>
          </div>
        </div>

        {/* Lista de Variantes */}
        <div>
          <h4 className="font-medium mb-3">Variantes Existentes</h4>
          {variants.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No hay variantes creadas</p>
          ) : (
            <div className="space-y-3">
              {variants.map((variant) => (
                <Card key={variant.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        {variant.images && variant.images.length > 0 ? (
                          <img
                            src={variant.images[0]}
                            alt={variant.name || "Variante"}
                            className="w-12 h-12 object-cover rounded border"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center">
                            <Layers className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="font-medium">{variant.name}</div>
                          <div className="text-sm text-gray-500">
                            {variant.sku && `SKU: ${variant.sku} • `}
                            Precio: {formatPrice(variant.priceCents || product.priceCents)} • 
                            Stock: {variant.inStock}
                            {variant.images && variant.images.length > 0 && ` • ${variant.images.length} imagen(es)`}
                          </div>
                          {/* Mostrar atributos en la lista */}
                          {variant.attributes && Object.keys(variant.attributes).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {Object.entries(variant.attributes).map(([key, value]) => (
                                <span 
                                  key={key} 
                                  className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs border"
                                >
                                  <span className="font-medium">{key}:</span> {value as string}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          variant.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {variant.isActive ? 'Activa' : 'Inactiva'}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditVariant(variant)}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteVariant(variant.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                        >
                          <Trash className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}