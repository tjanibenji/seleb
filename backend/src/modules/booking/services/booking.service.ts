import { TransactionStatus } from '../../../generated/prism/enums.js';
import { prisma } from '../../../lib/prisma.js';
import { logInfo, logError } from '../../../utils/logger.js';

// Get user's bookings
export async function getUserBookings(userId: string) {
  try {
    const bookings = await prisma.booking.findMany({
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

    return bookings;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Get user bookings failed', { userId, error: message });
    throw error;
  }
}

// Get booking by ID
export async function getBookingById(id: string, userId?: string) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true,
            slug: true,
            avatar: true,
            category: true,
            bookingFee: true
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

    if (!booking) {
      throw new Error('Booking not found');
    }

    // If userId provided, verify ownership (non-admin users can only see their own bookings)
    if (userId && booking.userId !== userId) {
      throw new Error('Unauthorized access to booking');
    }

    return booking;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Get booking by ID failed', { id, userId, error: message });
    throw error;
  }
}

// Get all bookings (admin)
export async function getAllBookings(filters?: { status?: TransactionStatus; celebrityId?: string; userId?: string }) {
  try {
    const where: any = {};

    if (filters?.status) where.status = filters.status;
    if (filters?.celebrityId) where.celebrityId = filters.celebrityId;
    if (filters?.userId) where.userId = filters.userId;

    const bookings = await prisma.booking.findMany({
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

    return bookings;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Get all bookings failed', { filters, error: message });
    throw error;
  }
}

// Create booking
export async function createBooking(userId: string, data: any) {
  try {
    // Verify celebrity exists and is active
    const celebrity = await prisma.celebrity.findUnique({
      where: { id: data.celebrityId },
      select: { id: true, name: true, bookingFee: true, isActive: true }
    });

    if (!celebrity) {
      throw new Error('Celebrity not found');
    }

    if (!celebrity.isActive) {
      throw new Error('Celebrity is not available for booking');
    }

    // Verify payment method exists and is active
    const paymentMethod = await prisma.paymentMethod.findUnique({
      where: { id: data.paymentMethodId },
      select: { id: true, isActive: true }
    });

    if (!paymentMethod) {
      throw new Error('Payment method not found');
    }

    if (!paymentMethod.isActive) {
      throw new Error('Payment method is not available');
    }

    // Calculate fees
    const baseFee = celebrity.bookingFee;
    const baseFeeNum = Number(baseFee); // Convert Decimal to number
    const serviceFee = baseFeeNum * 0.05; // 5% service fee
    const totalAmount = baseFeeNum + serviceFee;

    // Parse eventDate
    const eventDate = new Date(data.eventDate);
    if (isNaN(eventDate.getTime())) {
      throw new Error('Invalid event date');
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        userId,
        celebrityId: data.celebrityId,
        paymentMethodId: data.paymentMethodId,
        eventType: data.eventType,
        eventName: data.eventName,
        location: data.location,
        eventDate,
        eventTime: data.eventTime,
        duration: data.duration,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        specialRequests: data.specialRequests,
        baseFee,
        serviceFee,
        totalAmount,
        paymentProofImage: data.paymentProofImage,
        transactionHash: data.transactionHash,
        status: 'PENDING'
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

    logInfo('BookingService', 'Booking created', {
      bookingId: booking.id,
      userId,
      celebrityId: data.celebrityId
    });

    return booking;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Create booking failed', { userId, data, error: message });
    throw error;
  }
}

// Update booking (admin)
export async function updateBooking(id: string, data: any) {
  try {
    const existing = await prisma.booking.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Booking not found');
    }

    // Parse eventDate if provided
    let eventDate = existing.eventDate;
    if (data.eventDate) {
      eventDate = new Date(data.eventDate);
      if (isNaN(eventDate.getTime())) {
        throw new Error('Invalid event date');
      }
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        ...data,
        eventDate: data.eventDate ? eventDate : undefined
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

    logInfo('BookingService', 'Booking updated', { bookingId: id });
    return booking;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Update booking failed', { id, data, error: message });
    throw error;
  }
}

// Update booking status (admin)
export async function updateBookingStatus(id: string, status: TransactionStatus, adminNotes?: string) {
  try {
    const existing = await prisma.booking.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error('Booking not found');
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        status,
        adminNotes: adminNotes || existing.adminNotes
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

    logInfo('BookingService', `Booking status updated to ${status}`, {
      bookingId: id,
      status,
      userId: booking.userId
    });

    return booking;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Update booking status failed', { id, status, error: message });
    throw error;
  }
}

// Cancel booking (user can cancel their own pending bookings)
export async function cancelBooking(id: string, userId: string) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Verify ownership
    if (booking.userId !== userId) {
      throw new Error('Unauthorized: You can only cancel your own bookings');
    }

    // Only pending bookings can be cancelled by users
    if (booking.status !== 'PENDING') {
      throw new Error(`Cannot cancel booking with status: ${booking.status}`);
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        celebrity: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    logInfo('BookingService', 'Booking cancelled by user', {
      bookingId: id,
      userId
    });

    return updatedBooking;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Cancel booking failed', { id, userId, error: message });
    throw error;
  }
}

// Delete booking (admin - hard delete)
export async function deleteBooking(id: string) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        eventType: true,
        celebrity: {
          select: { name: true }
        }
      }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    await prisma.booking.delete({
      where: { id }
    });

    logInfo('BookingService', 'Booking deleted', {
      bookingId: id,
      eventType: booking.eventType,
      celebrity: booking.celebrity.name
    });

    return {
      id: booking.id,
      deleted: true
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError('BookingService', 'Delete booking failed', { id, error: message });
    throw error;
  }
}
