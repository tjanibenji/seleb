import { TransactionStatus } from '../../../generated/prism/enums.js';
import { prisma } from '../../../lib/prisma.js';
import { logInfo, logError } from '../../../utils/logger.js';

// Get user's donations
export async function getUserDonations(userId: string) {
  try {
    const donations = await prisma.donation.findMany({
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

    return donations;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Get user donations failed', { userId, error: message });
    throw error;
  }
}

// Get donation by ID
export async function getDonationById(id: string, userId?: string) {
  try {
    const donation = await prisma.donation.findUnique({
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

    if (!donation) {
      throw new Error('Donation not found');
    }

    // If userId provided, verify ownership (non-admin users can only see their own donations)
    if (userId && donation.userId && donation.userId !== userId) {
      throw new Error('Unauthorized access to donation');
    }

    return donation;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Get donation by ID failed', { id, userId, error: message });
    throw error;
  }
}

// Get all donations (admin)
export async function getAllDonations(filters?: any) {
  try {
    const where: any = {};

    if (filters?.status) where.status = filters.status;
    if (filters?.celebrityId) where.celebrityId = filters.celebrityId;
    if (filters?.userId) where.userId = filters.userId;
    if (filters?.charity) where.charity = { contains: filters.charity, mode: 'insensitive' };

    const donations = await prisma.donation.findMany({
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

    return donations;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Get all donations failed', { filters, error: message });
    throw error;
  }
}

// Create donation
export async function createDonation(data: any, userId?: string) {
  try {
    // Verify celebrity exists and is active
    const celebrity = await prisma.celebrity.findUnique({
      where: { id: data.celebrityId },
      select: { id: true, name: true, isActive: true, donationCharities: true }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    if (!celebrity.isActive) {
      throw new Error('Celebrity is not accepting donations');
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

    // Calculate fees
    const amount = Number(data.amount);
    const processingFee = amount * 0.03; // 3% processing fee
    const totalAmount = amount + processingFee;

    // Prepare donation data
    const donationData: any = {
      celebrityId: data.celebrityId,
      paymentMethodId: data.paymentMethodId,
      amount: data.amount,
      charity: data.charity,
      message: data.message || null,
      processingFee,
      totalAmount,
      paymentProofImage: data.paymentProofImage,
      transactionHash: data.transactionHash,
      status: 'PENDING' as TransactionStatus
    };

    // Set user if authenticated
    if (userId) {
      donationData.userId = userId;
    }

    // Handle anonymous donations
    if (data.isAnonymous) {
      donationData.isAnonymous = true;
      donationData.anonymousName = data.anonymousName || null;
      donationData.fullName = null;
      donationData.email = null;
    } else {
      donationData.isAnonymous = false;
      donationData.anonymousName = null;
      donationData.fullName = data.fullName;
      donationData.email = data.email;
    }

    // Create donation
    const donation = await prisma.donation.create({
      data: donationData,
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

    logInfo('DonationService', 'Donation created', {
      donationId: donation.id,
      userId: userId || 'anonymous',
      celebrityId: data.celebrityId,
      amount: data.amount,
      charity: data.charity
    });

    return donation;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Create donation failed', { data, userId, error: message });
    throw error;
  }
}

// Update donation (admin)
export async function updateDonation(id: string, data: any) {
  try {
    const existing = await prisma.donation.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Donation not found');
    }

    const donation = await prisma.donation.update({
      where: { id },
      data,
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

    logInfo('DonationService', 'Donation updated', { donationId: id });
    return donation;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Update donation failed', { id, data, error: message });
    throw error;
  }
}

// Update donation status (admin)
export async function updateDonationStatus(id: string, data: any) {
  try {
    const existing = await prisma.donation.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Donation not found');
    }

    const donation = await prisma.donation.update({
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

    logInfo('DonationService', `Donation status updated to ${data.status}`, {
      donationId: id,
      status: data.status,
      userId: donation.userId
    });

    return donation;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Update donation status failed', { id, data, error: message });
    throw error;
  }
}

// Delete donation (admin)
export async function deleteDonation(id: string) {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id },
      select: {
        id: true,
        amount: true,
        charity: true,
        celebrity: {
          select: { name: true }
        }
      }
    });

    if (!donation) {
      throw new Error('Donation not found');
    }

    await prisma.donation.delete({
      where: { id }
    });

    logInfo('DonationService', 'Donation deleted', {
      donationId: id,
      amount: donation.amount,
      charity: donation.charity,
      celebrity: donation.celebrity.name
    });

    return {
      id: donation.id,
      deleted: true
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('DonationService', 'Delete donation failed', { id, error: message });
    throw error;
  }
}
