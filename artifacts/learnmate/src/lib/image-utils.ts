export const MAX_IMAGE_DIM = 1024;

export interface ProcessedImageResult {
  dataUrl: string;
  wasBrightened: boolean;
  width: number;
  height: number;
}

/**
 * Compute mean perceived luminance on a downsampled thumbnail and lift shadows
 * gently when a photographed notebook/textbook page is dark or underexposed.
 */
function brightenIfDark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): boolean {
  try {
    const sampleW = Math.min(96, width);
    const sampleH = Math.min(96, height);
    const off = document.createElement("canvas");
    off.width = sampleW;
    off.height = sampleH;
    const octx = off.getContext("2d");
    if (!octx) return false;
    octx.drawImage(ctx.canvas, 0, 0, sampleW, sampleH);
    const { data } = octx.getImageData(0, 0, sampleW, sampleH);
    let sum = 0;
    const px = sampleW * sampleH;
    for (let i = 0; i < data.length; i += 4) {
      sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    const avgLuma = sum / Math.max(1, px);
    if (avgLuma >= 105) return false;

    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;
    // Gentle gamma/gain lift so dim handwritten ink becomes readable without blowing highlights
    const gain = Math.min(1.65, Math.max(1.18, 138 / Math.max(32, avgLuma)));
    const gamma = 0.85;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.min(255, Math.round(Math.pow(d[i] / 255, gamma) * 255 * gain));
      d[i + 1] = Math.min(255, Math.round(Math.pow(d[i + 1] / 255, gamma) * 255 * gain));
      d[i + 2] = Math.min(255, Math.round(Math.pow(d[i + 2] / 255, gamma) * 255 * gain));
    }
    ctx.putImageData(imgData, 0, 0);
    return true;
  } catch {
    return false;
  }
}

export function isSupportedImageFile(file: File): boolean {
  const isImageMime = file.type.startsWith("image/");
  const isImageExt = /\.(jpe?g|png|webp|heic|heif|gif)$/i.test(file.name || "");
  return isImageMime || isImageExt;
}

export function compressImageToDataUrl(file: File): Promise<ProcessedImageResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.onload = () => {
      const src = String(reader.result || "");
      const img = new Image();
      img.onerror = () =>
        reject(new Error("Please pick a valid photo (JPG, PNG, or WebP)."));
      img.onload = () => {
        const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ dataUrl: src, wasBrightened: false, width: targetW, height: targetH });
          return;
        }
        // White backing prevents transparent PNGs from turning black/dark on JPEG export
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const wasBrightened = brightenIfDark(ctx, targetW, targetH);
        resolve({
          dataUrl: canvas.toDataURL("image/jpeg", 0.82),
          wasBrightened,
          width: targetW,
          height: targetH,
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function processVideoFrameToDataUrl(video: HTMLVideoElement): ProcessedImageResult {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(vw, vh));
  const targetW = Math.max(1, Math.round(vw * scale));
  const targetH = Math.max(1, Math.round(vh * scale));
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not capture camera frame.");
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(video, 0, 0, targetW, targetH);
  const wasBrightened = brightenIfDark(ctx, targetW, targetH);
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.84),
    wasBrightened,
    width: targetW,
    height: targetH,
  };
}
