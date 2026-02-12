import { prisma } from '../../../lib/prisma.js';
import { logInfo, logError } from '../../../utils/logger.js';

// Get all active celebrities (public)
export async function getActiveCelebrities() {
  try {
    const celebrities = await prisma.celebrity.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        bookingFee: true,
        avatar: true,
        isFeatured: true,
        createdAt: true
      }
    });

    return celebrities;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Get active celebrities failed', { error: message });
    throw error;
  }
}

// Get celebrity by slug (public)
export async function getCelebrityBySlug(slug: string) {
  try {
    const celebrity = await prisma.celebrity.findFirst({
      where: {
        slug,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        bookingFee: true,
        donationCharities: true,
        fanCardTiers: true,
        avatar: true,
        gallery: true,
        isFeatured: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    return celebrity;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Get celebrity by slug failed', { slug, error: message });
    throw error;
  }
}

// Get all celebrities including inactive (admin)
export async function getAllCelebrities() {
  try {
    const celebrities = await prisma.celebrity.findMany({
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        bookingFee: true,
        donationCharities: true,
        fanCardTiers: true,
        avatar: true,
        gallery: true,
        isActive: true,
        isFeatured: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return celebrities;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Get all celebrities failed', { error: message });
    throw error;
  }
}

// Get celebrity by ID (admin)
export async function getCelebrityById(id: string) {
  try {
    const celebrity = await prisma.celebrity.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        bookingFee: true,
        donationCharities: true,
        fanCardTiers: true,
        avatar: true,
        gallery: true,
        isActive: true,
        isFeatured: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    return celebrity;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Get celebrity by ID failed', { id, error: message });
    throw error;
  }
}

// Create new celebrity (admin)
export async function createCelebrity(data: any) {
  try {
    // Check if celebrity with same name already exists (using findFirst since name is not @unique)
    const existingByName = await prisma.celebrity.findFirst({
      where: { name: data.name }
    });

    if (existingByName) {
      throw new Error('Celebrity with this name already exists');
    }

    // Check if slug already exists (slug is @unique, so use findUnique)
    const existingBySlug = await prisma.celebrity.findUnique({
      where: { slug: data.slug }
    });

    if (existingBySlug) {
      throw new Error('Celebrity with this slug already exists');
    }

    const celebrity = await prisma.celebrity.create({
      data: {
        ...data,
        gallery: data.gallery || []
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        bookingFee: true,
        donationCharities: true,
        fanCardTiers: true,
        avatar: true,
        gallery: true,
        isActive: true,
        isFeatured: true,
        createdAt: true,
        updatedAt: true
      }
    });

    logInfo('CelebrityService', 'Celebrity created', { id: celebrity.id, name: celebrity.name });
    return celebrity;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Create celebrity failed', { data, error: message });
    throw error;
  }
}

// Update celebrity (admin)
export async function updateCelebrity(id: string, data: any) {
  try {
    // Check if celebrity exists
    const existing = await prisma.celebrity.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Celebrity not found');
    }

    // If updating name, check for duplicates (using findFirst)
    if (data.name && data.name !== existing.name) {
      const duplicateName = await prisma.celebrity.findFirst({
        where: { name: data.name }
      });

      if (duplicateName) {
        throw new Error('Celebrity with this name already exists');
      }
    }

    // If updating slug, check for duplicates (slug is @unique, so use findUnique)
    if (data.slug && data.slug !== existing.slug) {
      const duplicateSlug = await prisma.celebrity.findUnique({
        where: { slug: data.slug }
      });

      if (duplicateSlug) {
        throw new Error('Celebrity with this slug already exists');
      }
    }

    const celebrity = await prisma.celebrity.update({
      where: { id },
      data: {
        ...data,
        // Handle gallery updates
        gallery: data.gallery !== undefined ? data.gallery : existing.gallery
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        bookingFee: true,
        donationCharities: true,
        fanCardTiers: true,
        avatar: true,
        gallery: true,
        isActive: true,
        isFeatured: true,
        createdAt: true,
        updatedAt: true
      }
    });

    logInfo('CelebrityService', 'Celebrity updated', { id, name: celebrity.name });
    return celebrity;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Update celebrity failed', { id, data, error: message });
    throw error;
  }
}

// SOFT DELETE (default) - Check for usage, block if used
export async function deleteCelebrity(id: string) {
  try {
    const [bookingCount, donationCount, fanCardCount] = await Promise.all([
      prisma.booking.count({ where: { celebrityId: id } }),
      prisma.donation.count({ where: { celebrityId: id } }),
      prisma.fanCard.count({ where: { celebrityId: id } })
    ]);

    const totalUsed = bookingCount + donationCount + fanCardCount;

    if (totalUsed > 0) {
      throw new Error(`Celebrity has ${bookingCount} bookings, ${donationCount} donations, ` + `${fanCardCount} fan cards. Use /force to delete everything.`);
    }

    // Only delete if no transactions
    return await prisma.celebrity.delete({ where: { id } });
  } catch (error) {
    throw error;
  }
}

// HARD DELETE (force) - Delete celebrity + ALL related records
export async function forceDeleteCelebrity(id: string) {
  try {
    // Delete ALL related records in transaction
    await prisma.$transaction([
      prisma.booking.deleteMany({ where: { celebrityId: id } }),
      prisma.donation.deleteMany({ where: { celebrityId: id } }),
      prisma.fanCard.deleteMany({ where: { celebrityId: id } }),
      prisma.celebrity.delete({ where: { id } })
    ]);

    return {
      deleted: true,
      message: 'Celebrity and all related transactions deleted'
    };
  } catch (error) {
    throw error;
  }
}

// Toggle celebrity active/inactive (admin)
export async function toggleCelebrityStatus(id: string) {
  try {
    const celebrity = await prisma.celebrity.findUnique({
      where: { id }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    const updatedCelebrity = await prisma.celebrity.update({
      where: { id },
      data: { isActive: !celebrity.isActive },
      select: {
        id: true,
        name: true,
        isActive: true
      }
    });

    const status = updatedCelebrity.isActive ? 'activated' : 'deactivated';
    logInfo('CelebrityService', `Celebrity ${status}`, { id, name: updatedCelebrity.name });
    return updatedCelebrity;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Toggle celebrity status failed', { id, error: message });
    throw error;
  }
}

// Toggle featured status (admin)
export async function toggleFeaturedStatus(id: string) {
  try {
    const celebrity = await prisma.celebrity.findUnique({
      where: { id }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    const updatedCelebrity = await prisma.celebrity.update({
      where: { id },
      data: { isFeatured: !celebrity.isFeatured },
      select: {
        id: true,
        name: true,
        isFeatured: true
      }
    });

    const status = updatedCelebrity.isFeatured ? 'featured' : 'unfeatured';
    logInfo('CelebrityService', `Celebrity ${status}`, { id, name: updatedCelebrity.name });
    return updatedCelebrity;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('CelebrityService', 'Toggle featured status failed', { id, error: message });
    throw error;
  }
}
