// components/admin/site-settings-client.tsx
"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, Upload, Settings, Palette, Building, Globe } from "lucide-react";
import { getSiteConfigs, createSiteConfig, updateSiteConfig, getSiteConfigValue } from "@/app/actions/siteConfig/siteConfig";
import { uploadImage } from "@/app/actions/image/image";

type SiteSettings = {
  // General
  site_name: string;
  site_description: string;
  site_logo: string;
  site_favicon: string;
  
  // Apariencia
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_family: string;
  
  // Negocio
  business_email: string;
  business_phone: string;
  business_address: string;
  business_hours: string;
  
  // Social
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  whatsapp_number: string;
};

export default function AdminSiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    site_name: "",
    site_description: "",
    site_logo: "",
    site_favicon: "",
    primary_color: "#3b82f6",
    secondary_color: "#64748b",
    accent_color: "#f59e0b",
    font_family: "Inter",
    business_email: "",
    business_phone: "",
    business_address: "",
    business_hours: "",
    facebook_url: "",
    instagram_url: "",
    twitter_url: "",
    whatsapp_number: ""
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Cargar todas las configuraciones
      const configsResult = await getSiteConfigs();
      
      if (configsResult.success && configsResult.data) {
        const configs = configsResult.data;
        const loadedSettings: Partial<SiteSettings> = {};

        configs.forEach(config => {
          if (config.key in settings) {
            loadedSettings[config.key as keyof SiteSettings] = config.value;
          }
        });

        setSettings(prev => ({ ...prev, ...loadedSettings }));
        
        // Set previews
        if (loadedSettings.site_logo) {
          setLogoPreview(loadedSettings.site_logo);
        }
        if (loadedSettings.site_favicon) {
          setFaviconPreview(loadedSettings.site_favicon);
        }
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (key: keyof SiteSettings, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = async (file: File, type: 'logo' | 'favicon') => {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        
        try {
          // Subir imagen usando tu Server Action
          const imageUrl = await uploadImage(base64);
          
          if (type === 'logo') {
            setLogoPreview(imageUrl);
            setSettings(prev => ({ ...prev, site_logo: imageUrl }));
          } else {
            setFaviconPreview(imageUrl);
            setSettings(prev => ({ ...prev, site_favicon: imageUrl }));
          }
        } catch (error) {
          console.error("Error uploading image:", error);
          alert("Error al subir la imagen");
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error reading file:", error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      
      const savePromises = Object.entries(settings).map(async ([key, value]) => {
        const configData = {
          key,
          value,
          description: getDescriptionForKey(key),
          category: getCategoryForKey(key)
        };

        // Verificar si ya existe
        const existingConfig = await getSiteConfigValue(key);
        
        if (existingConfig !== null && existingConfig !== undefined) {
          // Actualizar existente (necesitamos el ID, así que usamos una función auxiliar)
          return updateExistingConfig(key, configData);
        } else {
          // Crear nuevo
          return createSiteConfig(configData);
        }
      });

      await Promise.all(savePromises);
      alert("Configuraciones guardadas correctamente");
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setSaving(false);
    }
  };

  // Función auxiliar para actualizar config existente (necesita el ID)
  const updateExistingConfig = async (key: string, configData: any) => {
    const configsResult = await getSiteConfigs();
    if (configsResult.success && configsResult.data) {
      const existing = configsResult.data.find(c => c.key === key);
      if (existing) {
        return updateSiteConfig(existing.id, configData);
      }
    }
    return createSiteConfig(configData);
  };

  const getDescriptionForKey = (key: string): string => {
    const descriptions: { [key: string]: string } = {
      site_name: "Nombre del sitio web",
      site_description: "Descripción del sitio web",
      site_logo: "Logo principal del sitio",
      site_favicon: "Favicon del sitio",
      primary_color: "Color primario de la marca",
      secondary_color: "Color secundario de la marca",
      accent_color: "Color de acento",
      font_family: "Familia tipográfica principal",
      business_email: "Email de contacto del negocio",
      business_phone: "Teléfono del negocio",
      business_address: "Dirección física del negocio",
      business_hours: "Horarios de atención",
      facebook_url: "URL de Facebook",
      instagram_url: "URL de Instagram",
      twitter_url: "URL de Twitter",
      whatsapp_number: "Número de WhatsApp para consultas"
    };
    return descriptions[key] || "Configuración del sitio";
  };

  const getCategoryForKey = (key: string): string => {
    if (key.startsWith('site_')) return 'general';
    if (key.includes('_color') || key.includes('font')) return 'appearance';
    if (key.startsWith('business_')) return 'business';
    if (key.includes('_url') || key.includes('whatsapp')) return 'social';
    return 'general';
  };

  if (loading) {
    return (
      <DashboardLayout role="ADMIN">
        <div className="max-w-4xl mx-auto py-10 px-4">
          <div className="flex justify-center items-center h-64">
            <p>Cargando configuraciones...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="ADMIN">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold">Configuración del Sitio</h2>
            <p className="text-gray-600">Gestioná la apariencia y configuración general de tu tienda</p>
          </div>
          <Button onClick={handleSaveSettings} disabled={saving} className="flex items-center gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="appearance" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Apariencia
            </TabsTrigger>
            <TabsTrigger value="business" className="flex items-center gap-2">
              <Building className="w-4 h-4" />
              Negocio
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Redes Sociales
            </TabsTrigger>
          </TabsList>

          {/* Pestaña General */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>Configuración General</CardTitle>
                <CardDescription>
                  Información básica y identidad visual de tu tienda
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Logo */}
                  <div className="space-y-4">
                    <Label htmlFor="site_logo">Logo del Sitio</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      <input
                        type="file"
                        id="site_logo"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 'logo');
                        }}
                        className="hidden"
                      />
                      <label htmlFor="site_logo" className="cursor-pointer block">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-sm text-gray-500">
                          Click para subir logo
                        </span>
                      </label>
                    </div>
                    {logoPreview && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-2">Vista previa:</p>
                        <img 
                          src={logoPreview} 
                          alt="Logo preview" 
                          className="h-16 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* Favicon */}
                  <div className="space-y-4">
                    <Label htmlFor="site_favicon">Favicon</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      <input
                        type="file"
                        id="site_favicon"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 'favicon');
                        }}
                        className="hidden"
                      />
                      <label htmlFor="site_favicon" className="cursor-pointer block">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-sm text-gray-500">
                          Click para subir favicon
                        </span>
                      </label>
                    </div>
                    {faviconPreview && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 mb-2">Vista previa:</p>
                        <img 
                          src={faviconPreview} 
                          alt="Favicon preview" 
                          className="h-8 w-8 object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="mb-2" htmlFor="site_name">Nombre del Sitio</Label>
                    <Input
                      id="site_name"
                      value={settings.site_name}
                      onChange={(e) => handleInputChange('site_name', e.target.value)}
                      placeholder="Mi Tienda Online"
                    />
                  </div>

                  <div>
                    <Label className="mb-2" htmlFor="site_description">Descripción del Sitio</Label>
                    <Textarea
                      id="site_description"
                      value={settings.site_description}
                      onChange={(e) => handleInputChange('site_description', e.target.value)}
                      placeholder="Descripción breve de tu tienda..."
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pestaña Apariencia */}
          <TabsContent value="appearance">
            <Card>
              <CardHeader>
                <CardTitle>Apariencia y Diseño</CardTitle>
                <CardDescription>
                  Personalizá los colores y tipografía de tu tienda
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="primary_color" className="block mb-2">
                      Color Primario
                    </Label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        id="primary_color"
                        value={settings.primary_color}
                        onChange={(e) => handleInputChange('primary_color', e.target.value)}
                        className="w-12 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={settings.primary_color}
                        onChange={(e) => handleInputChange('primary_color', e.target.value)}
                        className="flex-1 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="secondary_color" className="block mb-2">
                      Color Secundario
                    </Label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        id="secondary_color"
                        value={settings.secondary_color}
                        onChange={(e) => handleInputChange('secondary_color', e.target.value)}
                        className="w-12 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={settings.secondary_color}
                        onChange={(e) => handleInputChange('secondary_color', e.target.value)}
                        className="flex-1 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="accent_color" className="block mb-2">
                      Color de Acento
                    </Label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        id="accent_color"
                        value={settings.accent_color}
                        onChange={(e) => handleInputChange('accent_color', e.target.value)}
                        className="w-12 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={settings.accent_color}
                        onChange={(e) => handleInputChange('accent_color', e.target.value)}
                        className="flex-1 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="mb-2" htmlFor="font_family">Familia Tipográfica</Label>
                  <select
                    id="font_family"
                    value={settings.font_family}
                    onChange={(e) => handleInputChange('font_family', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="Inter">Inter</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Open Sans">Open Sans</option>
                    <option value="Montserrat">Montserrat</option>
                    <option value="Poppins">Poppins</option>
                    <option value="System">System Font</option>
                  </select>
                </div>

                {/* Preview de colores */}
                <div className="p-4 border rounded-lg bg-gray-50">
                  <h4 className="font-medium mb-3">Vista previa de colores:</h4>
                  <div className="flex gap-2">
                    <div 
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: settings.primary_color }}
                    ></div>
                    <div 
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: settings.secondary_color }}
                    ></div>
                    <div 
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: settings.accent_color }}
                    ></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pestaña Negocio */}
          <TabsContent value="business">
            <Card>
              <CardHeader>
                <CardTitle>Información del Negocio</CardTitle>
                <CardDescription>
                  Datos de contacto e información comercial
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2" htmlFor="business_email">Email de Contacto</Label>
                    <Input
                      id="business_email"
                      type="email"
                      value={settings.business_email}
                      onChange={(e) => handleInputChange('business_email', e.target.value)}
                      placeholder="contacto@mitienda.com"
                    />
                  </div>

                  <div>
                    <Label className="mb-2" htmlFor="business_phone">Teléfono</Label>
                    <Input
                      id="business_phone"
                      value={settings.business_phone}
                      onChange={(e) => handleInputChange('business_phone', e.target.value)}
                      placeholder="+54 11 1234-5678"
                    />
                  </div>
                </div>

                <div>
                  <Label className="mb-2" htmlFor="business_address">Dirección</Label>
                  <Input
                    id="business_address"
                    value={settings.business_address}
                    onChange={(e) => handleInputChange('business_address', e.target.value)}
                    placeholder="Av. Siempre Viva 123, Buenos Aires"
                  />
                </div>

                <div>
                  <Label className="mb-2" htmlFor="business_hours">Horarios de Atención</Label>
                  <Textarea
                    id="business_hours"
                    value={settings.business_hours}
                    onChange={(e) => handleInputChange('business_hours', e.target.value)}
                    placeholder="Lunes a Viernes: 9:00 - 18:00\nSábados: 9:00 - 13:00"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pestaña Redes Sociales */}
          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle>Redes Sociales</CardTitle>
                <CardDescription>
                  Enlaces a tus redes sociales y canales de contacto
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2" htmlFor="facebook_url">Facebook</Label>
                    <Input
                      id="facebook_url"
                      type="url"
                      value={settings.facebook_url}
                      onChange={(e) => handleInputChange('facebook_url', e.target.value)}
                      placeholder="https://facebook.com/tu-pagina"
                    />
                  </div>

                  <div>
                    <Label className="mb-2" htmlFor="instagram_url">Instagram</Label>
                    <Input
                      id="instagram_url"
                      type="url"
                      value={settings.instagram_url}
                      onChange={(e) => handleInputChange('instagram_url', e.target.value)}
                      placeholder="https://instagram.com/tu-usuario"
                    />
                  </div>

                  <div>
                    <Label className="mb-2" htmlFor="twitter_url">Twitter</Label>
                    <Input
                      id="twitter_url"
                      type="url"
                      value={settings.twitter_url}
                      onChange={(e) => handleInputChange('twitter_url', e.target.value)}
                      placeholder="https://twitter.com/tu-usuario"
                    />
                  </div>

                  <div>
                    <Label className="mb-2" htmlFor="whatsapp_number">WhatsApp</Label>
                    <Input
                      id="whatsapp_number"
                      value={settings.whatsapp_number}
                      onChange={(e) => handleInputChange('whatsapp_number', e.target.value)}
                      placeholder="+5491112345678"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}