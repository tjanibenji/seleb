// Shared slug utility for entire application
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/['"]/g, '') // Remove apostrophes/quotes
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphen
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

// Generate unique slug (with number suffix if needed)
export async function generateUniqueSlug(name: string, checkUnique: (slug: string) => Promise<boolean>, existingId?: string): Promise<string> {
  let baseSlug = generateSlug(name);
  let slug = baseSlug;
  let counter = 1;

  let isUnique = await checkUnique(slug);

  while (!isUnique && counter < 100) {
    slug = `${baseSlug}-${counter}`;
    isUnique = await checkUnique(slug);
    counter++;
  }

  if (!isUnique) {
    throw new Error('Cannot generate unique slug');
  }

  return slug;
}
