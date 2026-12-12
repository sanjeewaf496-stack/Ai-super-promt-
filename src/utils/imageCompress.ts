export interface CompressedImageResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64Length = dataUrl.length - commaIdx - 1;
  return Math.floor((base64Length * 3) / 4);
}

/**
 * Compresses a gallery/camera image using HTML5 Canvas so it fits comfortably
 * inside Firestore documents (< 220 KB) and loads fast for visitors worldwide.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 960,
  targetMaxBytes = 190_000,
): Promise<CompressedImageResult> {
  const img = await loadImageFromFile(file);

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  let width = Math.max(1, Math.round(img.width * scale));
  let height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression canvas is unavailable in this browser.');
  }

  const qualities = [0.82, 0.7, 0.58, 0.45, 0.35];
  const formats = ['image/webp', 'image/jpeg'];

  for (let pass = 0; pass < 2; pass++) {
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const mime of formats) {
      for (const quality of qualities) {
        const candidate = canvas.toDataURL(mime, quality);
        if (mime === 'image/webp' && !candidate.startsWith('data:image/webp')) {
          continue;
        }
        const bytes = estimateBase64Bytes(candidate);
        if (bytes <= targetMaxBytes) {
          return {
            dataUrl: candidate,
            originalBytes: file.size,
            compressedBytes: bytes,
            width,
            height,
          };
        }
      }
    }

    // Second pass scales down further if image is extraordinarily complex
    width = Math.max(320, Math.round(width * 0.7));
    height = Math.max(240, Math.round(height * 0.7));
  }

  // Final fallback at reduced dimensions
  canvas.width = width;
  canvas.height = height;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  const finalUrl = canvas.toDataURL('image/jpeg', 0.45);
  return {
    dataUrl: finalUrl,
    originalBytes: file.size,
    compressedBytes: estimateBase64Bytes(finalUrl),
    width,
    height,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
