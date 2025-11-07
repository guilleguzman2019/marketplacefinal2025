export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD") // Quitar acentos
    .replace(/[\u0300-\u036f]/g, "") // Quitar tildes
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // Reemplazar caracteres no alfanuméricos por guión
    .replace(/^-+|-+$/g, ""); // Quitar guiones al inicio/final
}
