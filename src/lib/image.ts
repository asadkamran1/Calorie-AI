const MAX_COMPRESSED_BYTES = 5.5 * 1024 * 1024;
const MAX_DIMENSION = 1600;

export function validateFoodImage(file: Pick<File, "type" | "size">) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > 20 * 1024 * 1024) throw new Error("Choose an image smaller than 20 MB.");
}

export async function compressFoodImage(file: File): Promise<{ mimeType: string; data: string }> {
  validateFoodImage(file);
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This image could not be processed in your browser.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let quality = 0.84;
    let result = await canvasBlob(canvas, quality);
    while (result.size > MAX_COMPRESSED_BYTES && quality > 0.5) {
      quality -= 0.1;
      result = await canvasBlob(canvas, quality);
    }
    if (result.size > MAX_COMPRESSED_BYTES) throw new Error("This image is too large to process. Choose a smaller image.");
    const dataUrl = await blobToDataUrl(result);
    return { mimeType: "image/jpeg", data: dataUrl.slice(dataUrl.indexOf(",") + 1) };
  } finally {
    bitmap.close();
  }
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("This image could not be processed in your browser.")), "image/jpeg", quality));
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("This image could not be read."));
    reader.onerror = () => reject(new Error("This image could not be read."));
    reader.readAsDataURL(blob);
  });
}
