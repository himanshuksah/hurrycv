export const cvPhotoMaxBytes = 2 * 1024 * 1024;
const allowedPhotoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateCVPhoto(file: Pick<File, "type" | "size">): string | null {
  if (!allowedPhotoTypes.has(file.type)) return "Choose a JPG, PNG, or WebP image.";
  if (file.size > cvPhotoMaxBytes) return "Choose an image smaller than 2 MB.";
  return null;
}