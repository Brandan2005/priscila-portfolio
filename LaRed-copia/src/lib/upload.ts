// src/lib/upload.ts
import imageCompression from 'browser-image-compression';

// IMPORTANT: Replace this with your actual server URL when deploying
const UPLOAD_BASE_URL = 'https://demo.invalid/uploads' // demo: la subida de fotos está simulada;
const UPLOAD_ENDPOINT = 'https://demo.invalid/upload';

export interface UploadResult {
  url: string;
  filename: string;
}

export const compressImage = async (file: File, maxSizeMB = 0.8): Promise<File> => {
  const options = {
    maxSizeMB,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.85,
  };
  return await imageCompression(file, options);
};

export const uploadPhoto = async (file: File, folder = 'services'): Promise<UploadResult> => {
  // Compress first
  const compressed = await compressImage(file);
  
  const formData = new FormData();
  formData.append('photo', compressed);
  formData.append('folder', folder);

  const response = await fetch(UPLOAD_ENDPOINT, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  const data = await response.json();
  
  if (!data.url) {
    throw new Error('Upload response missing URL');
  }

  return { url: data.url, filename: data.filename };
};

export const uploadMultiplePhotos = async (
  files: File[],
  folder = 'services',
  onProgress?: (completed: number, total: number) => void
): Promise<string[]> => {
  const urls: string[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const result = await uploadPhoto(files[i], folder);
    urls.push(result.url);
    onProgress?.(i + 1, files.length);
  }
  
  return urls;
};

// For development/demo: convert file to base64 data URL when server isn't available
export const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
