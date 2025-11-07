"use server";

import { readdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.resolve("./uploads");

// Función para guardar la imagen base64 (ejemplo simple, en producción usaría storage en la nube)
export async function uploadImage(base64Data: string): Promise<string> {
  try {
    // Extraer el contenido base64 real (data:image/png;base64,...)
    const matches = base64Data.match(/^data:(image\/.+);base64,(.+)$/);
    if (!matches) throw new Error("Invalid base64 image data");

    const ext = matches[1].split("/")[1]; // ej: png, jpeg
    const data = matches[2];

    // Generar nombre único
    const fileName = `${randomUUID()}.${ext}`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    // Asegurarse que la carpeta exista, sino crearla (podés usar mkdir con recursive)
    try {
      await readdir(UPLOAD_DIR);
    } catch {
      await import("fs").then((fs) => fs.mkdirSync(UPLOAD_DIR, { recursive: true }));
    }

    // Guardar archivo
    await writeFile(filePath, Buffer.from(data, "base64"));

    // Retornar URL pública (ajustar según configuración)
    return `/uploads/${fileName}`;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error("No se pudo subir la imagen");
  }
}

// Función para eliminar imagen por URL (path relativo)
// Función para eliminar imagen por URL (path relativo)
export async function deleteImage(imageUrl: string): Promise<void> {
  try {
    // Extraer el nombre del archivo de la URL (/uploads/filename.ext)
    const fileName = path.basename(imageUrl);
    const filePath = path.join(UPLOAD_DIR, fileName);
    
    await unlink(filePath);
  } catch (error) {
    console.error("Error deleting image:", error);
    // No tiro error para que no rompa el flujo si no se encuentra archivo
  }
}
