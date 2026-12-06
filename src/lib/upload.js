
import { supabase } from "@/lib/supabase";

const MAX_SIZE = 8 * 1024 * 1024;
const STORAGE_BUCKET = "images";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

export function validateImageFile(file) {
  if (!file) return "Няма избран файл.";

  if (!file.type || !ALLOWED_TYPES.includes(file.type)) {
    return "Моля, изберете JPG, PNG, WebP или HEIC изображение.";
  }

  if (file.size > MAX_SIZE) {
    return "Файлът е твърде голям (максимум 8 MB).";
  }

  return null;
}

function getFileExtension(file) {
  const name = file.name || "";
  const extension = name.split(".").pop()?.toLowerCase();

  if (extension && /^[a-z0-9]{2,5}$/.test(extension)) {
    return extension;
  }

  const extensionsByType = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/heic": "heic",
    "image/heif": "heif",
  };

  return extensionsByType[file.type] || "jpg";
}

function createStoragePath(file, folder) {
  const extension = getFileExtension(file);
  const uniqueId = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;

  return `${folder}/${uniqueId}.${extension}`;
}

async function uploadToStorage(file, folder) {
  const problem = validateImageFile(file);

  if (problem) {
    throw new Error(problem);
  }

  if (!file.uri) {
    throw new Error(
      "Липсва URI на изображението. Използвай Expo ImagePicker."
    );
  }

  const response = await fetch(file.uri);
  const blob = await response.blob();

  const path = createStoragePath(file, folder);

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, blob, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  return data.path;
}

// Частни снимки: връща Storage path, не публичен URL.
export async function uploadPrivateImage(file) {
  return uploadToStorage(file, "private");
}

// Публични снимки: връща Storage path.
// Публичният URL се генерира отделно чрез getPublicUrl().
export async function uploadPublicImage(file) {
  return uploadToStorage(file, "public");
}

export async function uploadImage(file, { isPrivate = false } = {}) {
  return isPrivate
    ? uploadPrivateImage(file)
    : uploadPublicImage(file);
}
