import { prisma } from '../../../lib/prisma.js';
import { logInfo, logError } from '../../../utils/logger.js';

// Get active payment methods
export async function getActivePaymentMethods() {
  try {
    return await prisma.paymentMethod.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        walletAddress: true,
        qrCodeImage: true,
        sortOrder: true
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Get active methods failed', { error: message });
    throw error;
  }
}

// Get all payment methods
export async function getAllPaymentMethods() {
  try {
    return await prisma.paymentMethod.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        walletAddress: true,
        qrCodeImage: true,
        isActive: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Get all methods failed', { error: message });
    throw error;
  }
}

// Get by ID
export async function getPaymentMethodById(id: string) {
  try {
    const method = await prisma.paymentMethod.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        walletAddress: true,
        qrCodeImage: true,
        isActive: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!method) throw new Error('Payment method not found');
    return method;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Get by ID failed', { id, error: message });
    throw error;
  }
}

// Create
export async function createPaymentMethod(data: any) {
  try {
    // Check duplicate name
    const existingName = await prisma.paymentMethod.findUnique({
      where: { name: data.name }
    });
    if (existingName) throw new Error('Payment method name already exists');

    // Check duplicate wallet address
    if (data.walletAddress) {
      const existingWallet = await prisma.paymentMethod.findUnique({
        where: { walletAddress: data.walletAddress }
      });
      if (existingWallet) throw new Error('Wallet address already exists');
    }

    // Get max sort order
    const maxOrder = await prisma.paymentMethod.aggregate({
      _max: { sortOrder: true }
    });

    const method = await prisma.paymentMethod.create({
      data: {
        ...data,
        sortOrder: maxOrder._max.sortOrder !== null ? maxOrder._max.sortOrder + 1 : 0
      },
      select: {
        id: true,
        name: true,
        walletAddress: true,
        qrCodeImage: true,
        isActive: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true
      }
    });

    logInfo('PaymentMethodService', 'Payment method created', { id: method.id });
    return method;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Create failed', { data, error: message });
    throw error;
  }
}

// Update
export async function updatePaymentMethod(id: string, data: any) {
  try {
    const existing = await prisma.paymentMethod.findUnique({ where: { id } });
    if (!existing) throw new Error('Payment method not found');

    // Check duplicate name if changing
    if (data.name && data.name !== existing.name) {
      const duplicate = await prisma.paymentMethod.findUnique({
        where: { name: data.name }
      });
      if (duplicate) throw new Error('Payment method name already exists');
    }

    // Check duplicate wallet address if changing
    if (data.walletAddress && data.walletAddress !== existing.walletAddress) {
      const duplicateWallet = await prisma.paymentMethod.findUnique({
        where: { walletAddress: data.walletAddress }
      });
      if (duplicateWallet) throw new Error('Wallet address already exists');
    }

    const method = await prisma.paymentMethod.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        walletAddress: true,
        qrCodeImage: true,
        isActive: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true
      }
    });

    logInfo('PaymentMethodService', 'Payment method updated', { id });
    return method;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Update failed', { id, data, error: message });
    throw error;
  }
}

// SOFT DELETE (default) - Check for usage, block if used
export async function deletePaymentMethod(id: string) {
  try {
    const method = await prisma.paymentMethod.findUnique({
      where: { id }
    });

    if (!method) {
      throw new Error('Payment method not found');
    }

    // Check if payment method has any transactions
    const [bookingCount, donationCount, fanCardCount] = await Promise.all([
      prisma.booking.count({ where: { paymentMethodId: id } }),
      prisma.donation.count({ where: { paymentMethodId: id } }),
      prisma.fanCard.count({ where: { paymentMethodId: id } })
    ]);

    const totalUsed = bookingCount + donationCount + fanCardCount;

    if (totalUsed > 0) {
      throw new Error(`Payment method has ${bookingCount} bookings, ` + `${donationCount} donations, and ${fanCardCount} fan cards. ` + `Cannot delete. Use /force to delete everything.`);
    }

    // Hard delete - permanently remove from database
    await prisma.paymentMethod.delete({
      where: { id }
    });

    logInfo('PaymentMethodService', 'Payment method permanently deleted', {
      id,
      name: method.name
    });

    return {
      id: method.id,
      name: method.name,
      deleted: true
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Delete payment method failed', { id, error: message });
    throw error;
  }
}

// Force delete payment method and ALL related transactions
export async function forceDeletePaymentMethod(id: string) {
  try {
    const method = await prisma.paymentMethod.findUnique({
      where: { id },
      select: { id: true, name: true }
    });

    if (!method) {
      throw new Error('Payment method not found');
    }

    // Delete ALL related records in transaction
    await prisma.$transaction([
      prisma.booking.deleteMany({ where: { paymentMethodId: id } }),
      prisma.donation.deleteMany({ where: { paymentMethodId: id } }),
      prisma.fanCard.deleteMany({ where: { paymentMethodId: id } }),
      prisma.paymentMethod.delete({ where: { id } })
    ]);

    logInfo('PaymentMethodService', 'Payment method and all transactions force deleted', {
      id,
      name: method.name
    });

    return {
      id: method.id,
      name: method.name,
      deleted: true,
      message: 'Payment method and all related transactions deleted'
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Force delete payment method failed', { id, error: message });
    throw error;
  }
}

// Toggle status
export async function togglePaymentMethodStatus(id: string) {
  try {
    const method = await prisma.paymentMethod.findUnique({ where: { id } });
    if (!method) throw new Error('Payment method not found');

    const updated = await prisma.paymentMethod.update({
      where: { id },
      data: { isActive: !method.isActive },
      select: { id: true, name: true, isActive: true }
    });

    logInfo('PaymentMethodService', `Payment method ${updated.isActive ? 'activated' : 'deactivated'}`, { id });
    return updated;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Toggle status failed', { id, error: message });
    throw error;
  }
}

// Reorder
export async function reorderPaymentMethods(items: Array<{ id: string; sortOrder: number }>) {
  try {
    const updates = items.map(item =>
      prisma.paymentMethod.update({
        where: { id: item.id },
        data: { sortOrder: item.sortOrder },
        select: { id: true, name: true, sortOrder: true }
      })
    );

    const results = await prisma.$transaction(updates);
    logInfo('PaymentMethodService', 'Payment methods reordered', { count: results.length });
    return results;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('PaymentMethodService', 'Reorder failed', { error: message });
    throw error;
  }
}
