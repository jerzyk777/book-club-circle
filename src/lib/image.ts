// Zmniejsza zdjęcie z telefonu przed wysłaniem (dłuższy bok max 1000 px, JPEG).
const MAX_SIDE = 1000;

export type PreparedImage = { base64: string; type: "image/jpeg"; previewUrl: string };

export async function prepareCover(file: File): Promise<PreparedImage> {
  const bitmap = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Brak obsługi obrazów w przeglądarce");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  if ("close" in bitmap) bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  return {
    base64: dataUrl.slice(dataUrl.indexOf(",") + 1),
    type: "image/jpeg",
    previewUrl: dataUrl,
  };
}

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      // imageOrientation uwzględnia obrót zdjęć z telefonu (EXIF)
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* spróbuj klasycznie */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
