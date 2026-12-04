export const getImageUrl = (path: string) => {
  if (!path || path === 'no-photo.webp') return '/placeholder.svg';
  if (path.startsWith('http')) return path;
  // a path that starts with "/" is a file served by this site itself (public/assets/...)
  if (path.startsWith('/')) return path;

  const cleanPath = path.startsWith('uploads') ? path : `uploads/${path}`;

  // Use environment variable for API base, removing /api suffix if present for image paths
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
  const base = apiBase.replace(/\/api$/, '');

  return `${base}/${cleanPath}`;
};
