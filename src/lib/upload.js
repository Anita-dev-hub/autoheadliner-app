import { supabase } from "@/api/Client";

const MAX_SIZE = 8 * 1024 * 1024;

export function validateImageFile(file) {
  if (!file) return "Няма избран файл.";
  if (!file.type?.startsWith("image/")) return "Моля, изберете изображение.";
  if (file.size > MAX_SIZE) return "Файлът е твърде голям (максимум 8 MB).";
  return null;
}

// Клиентските снимки се качват като частни файлове и се показват чрез подписан линк.
export async function uploadPrivateImage(file) {
  const { file_uri } = await supabase.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
}

// Снимките на услуги, проекти и профили са публични.
export async function uploadPublicImage(file) {
  const { file_url } = await supabase.integrations.Core.UploadPublicFile({ file });
  return file_url;
}

export async function uploadImage(file, { isPrivate = false } = {}) {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);
  return isPrivate ? uploadPrivateImage(file) : uploadPublicImage(file);
}