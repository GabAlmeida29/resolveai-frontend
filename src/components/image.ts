export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_MB = 5;

export function validateImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return 'Formato não aceito. Use JPEG, PNG ou WEBP.';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024)
    return `A imagem passa do limite de ${MAX_IMAGE_MB} MB.`;
  return null;
}
