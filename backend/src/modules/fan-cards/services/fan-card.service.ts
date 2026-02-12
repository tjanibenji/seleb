import { prisma } from '../../../lib/prisma.js';
import { logInfo, logError } from '../../../utils/logger.js';

const PROCESSING_FEE = 9.95; // Fixed fee for fan cards

// Get user's fan cards
export async function getUserFanCards(userId: string) {
  try {
    const fanCards = await prisma.fanCard.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true,
            slug: true,
            avatar: true,
            category: true
          }
        },
        paymentMethod: {
          select: {
            id: true,
            name: true,
            walletAddress: true,
            qrCodeImage: true
          }
        }
      }
    });

    return fanCards;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Get user fan cards failed', { userId, error: message });
    throw error;
  }
}

// Get fan card by ID
export async function getFanCardById(id: string, userId?: string) {
  try {
    const fanCard = await prisma.fanCard.findUnique({
      where: { id },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true,
            slug: true,
            avatar: true,
            category: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        paymentMethod: {
          select: {
            id: true,
            name: true,
            walletAddress: true,
            qrCodeImage: true
          }
        }
      }
    });

    if (!fanCard) {
      throw new Error('Fan card not found');
    }

    // If userId provided, verify ownership
    if (userId && fanCard.userId !== userId) {
      throw new Error('Unauthorized access to fan card');
    }

    return fanCard;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Get fan card by ID failed', { id, userId, error: message });
    throw error;
  }
}

// Get all fan cards (admin)
export async function getAllFanCards(filters?: any) {
  try {
    const where: any = {};

    if (filters?.status) where.status = filters.status;
    if (filters?.celebrityId) where.celebrityId = filters.celebrityId;
    if (filters?.userId) where.userId = filters.userId;
    if (filters?.tier) where.tier = filters.tier;
    if (filters?.cardShipped !== undefined) where.cardShipped = filters.cardShipped === 'true';

    const fanCards = await prisma.fanCard.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true,
            slug: true,
            avatar: true,
            category: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        paymentMethod: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return fanCards;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Get all fan cards failed', { filters, error: message });
    throw error;
  }
}

// Create fan card
export async function createFanCard(data: any, userId: string) {
  try {
    // Verify celebrity exists and is active
    const celebrity = await prisma.celebrity.findUnique({
      where: { id: data.celebrityId },
      select: { id: true, name: true, isActive: true }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    if (!celebrity.isActive) {
      throw new Error('Celebrity is not available for fan cards');
    }

    // Verify payment method exists and is active
    const paymentMethod = await prisma.paymentMethod.findUnique({
      where: { id: data.paymentMethodId },
      select: { id: true, name: true, isActive: true }
    });

    if (!paymentMethod) {
      throw new Error('Payment method not found');
    }

    if (!paymentMethod.isActive) {
      throw new Error('Payment method is not available');
    }

    // Calculate total amount
    const tierPrice = Number(data.tierPrice);
    const totalAmount = tierPrice + PROCESSING_FEE;

    // Set expiry date (1 year from now)
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    // Parse date of birth if provided
    let dateOfBirth = null;
    if (data.dateOfBirth) {
      dateOfBirth = new Date(data.dateOfBirth);
      if (isNaN(dateOfBirth.getTime())) {
        throw new Error('Invalid date of birth');
      }
    }

    // Create fan card
    const fanCard = await prisma.fanCard.create({
      data: {
        userId,
        celebrityId: data.celebrityId,
        paymentMethodId: data.paymentMethodId,
        tier: data.tier,
        tierPrice: data.tierPrice,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        dateOfBirth: dateOfBirth,
        shippingAddress: data.shippingAddress || null,
        processingFee: PROCESSING_FEE,
        totalAmount,
        paymentProofImage: data.paymentProofImage,
        transactionHash: data.transactionHash,
        status: 'PENDING',
        expiresAt
      },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true,
            slug: true,
            avatar: true
          }
        },
        paymentMethod: {
          select: {
            id: true,
            name: true,
            walletAddress: true,
            qrCodeImage: true
          }
        }
      }
    });

    logInfo('FanCardService', 'Fan card created', {
      fanCardId: fanCard.id,
      userId,
      celebrityId: data.celebrityId,
      tier: data.tier,
      amount: totalAmount
    });

    return fanCard;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Create fan card failed', { data, userId, error: message });
    throw error;
  }
}

// Update fan card (admin)
export async function updateFanCard(id: string, data: any) {
  try {
    const existing = await prisma.fanCard.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Fan card not found');
    }

    // If tier or tierPrice changes, recalculate total
    let updateData = { ...data };

    if (data.tierPrice || data.tier) {
      const newPrice = data.tierPrice ? Number(data.tierPrice) : Number(existing.tierPrice);
      updateData.totalAmount = newPrice + PROCESSING_FEE;
    }

    // Parse date of birth if provided
    if (data.dateOfBirth) {
      const dateOfBirth = new Date(data.dateOfBirth);
      if (isNaN(dateOfBirth.getTime())) {
        throw new Error('Invalid date of birth');
      }
      updateData.dateOfBirth = dateOfBirth;
    }

    const fanCard = await prisma.fanCard.update({
      where: { id },
      data: updateData,
      include: {
        celebrity: {
          select: {
            id: true,
            name: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        paymentMethod: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    logInfo('FanCardService', 'Fan card updated', { fanCardId: id });
    return fanCard;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Update fan card failed', { id, data, error: message });
    throw error;
  }
}

// Update fan card status (admin)
export async function updateFanCardStatus(id: string, data: any) {
  try {
    const existing = await prisma.fanCard.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Fan card not found');
    }

    const fanCard = await prisma.fanCard.update({
      where: { id },
      data: {
        status: data.status,
        adminNotes: data.adminNotes || existing.adminNotes
      },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    logInfo('FanCardService', `Fan card status updated to ${data.status}`, {
      fanCardId: id,
      status: data.status,
      userId: fanCard.userId
    });

    return fanCard;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Update fan card status failed', { id, data, error: message });
    throw error;
  }
}

// Update shipping status (admin)
export async function updateShippingStatus(id: string, data: any) {
  try {
    const existing = await prisma.fanCard.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Fan card not found');
    }

    const shippedAt = data.shippedAt ? new Date(data.shippedAt) : new Date();

    const fanCard = await prisma.fanCard.update({
      where: { id },
      data: {
        cardShipped: true,
        trackingNumber: data.trackingNumber,
        shippedAt,
        adminNotes: data.adminNotes || existing.adminNotes
      },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    logInfo('FanCardService', 'Fan card marked as shipped', {
      fanCardId: id,
      trackingNumber: data.trackingNumber,
      userId: fanCard.userId
    });

    return fanCard;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Update shipping status failed', { id, data, error: message });
    throw error;
  }
}

// Delete fan card (admin)
export async function deleteFanCard(id: string) {
  try {
    const fanCard = await prisma.fanCard.findUnique({
      where: { id },
      select: {
        id: true,
        tier: true,
        celebrity: {
          select: { name: true }
        }
      }
    });

    if (!fanCard) {
      throw new Error('Fan card not found');
    }

    await prisma.fanCard.delete({
      where: { id }
    });

    logInfo('FanCardService', 'Fan card deleted', {
      fanCardId: id,
      tier: fanCard.tier,
      celebrity: fanCard.celebrity.name
    });

    return {
      id: fanCard.id,
      deleted: true
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('FanCardService', 'Delete fan card failed', { id, error: message });
    throw error;
  }
}
