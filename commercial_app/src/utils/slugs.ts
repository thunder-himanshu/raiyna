

export const toSlug = (text: string | undefined | null): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
};

export const fromSlug = (slug: string): string => {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

export const normalizeCategory = (category: string): string => {
  // Map display names to URL friendly slugs if needed, or simple lowercasing
  return category.toLowerCase().replace(/ /g, '-');
};
