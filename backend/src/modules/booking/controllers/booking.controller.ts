import { Request, Response } from 'express';
import {
  getUserBookings,
  getBookingById,
  getAllBookings,
  createBooking,
  updateBooking,
  updateBookingStatus,
  cancelBooking,
  deleteBooking
} from '../services/booking.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Get current user's bookings
export async function getMyBookings(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const bookings = await getUserBookings(req.user.id);
    res.json(success('Bookings retrieved', bookings));
  } catch (err: any) {
    logError('BookingController', 'Get my bookings failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get booking by ID
export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid booking ID'));
    }

    // For non-admin users, pass userId to verify ownership
    const userId = req.user?.role === 'ADMIN' ? undefined : req.user?.id;
    const booking = await getBookingById(id, userId);
    
    res.json(success('Booking retrieved', booking));
  } catch (err: any) {
    logError('BookingController', 'Get booking by ID failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get all bookings with filters (admin)
export async function getAll(req: Request, res: Response) {
  try {
    const { status, celebrityId, userId } = req.query;

    const filters: any = {};
    if (status && typeof status === 'string') filters.status = status;
    if (celebrityId && typeof celebrityId === 'string') filters.celebrityId = celebrityId;
    if (userId && typeof userId === 'string') filters.userId = userId;

    const bookings = await getAllBookings(filters);
    res.json(success('All bookings retrieved', bookings));
  } catch (err: any) {
    logError('BookingController', 'Get all bookings failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Create booking
export async function create(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const booking = await createBooking(req.user.id, req.body);
    res.status(201).json(success('Booking created successfully', booking));
  } catch (err: any) {
    logError('BookingController', 'Create booking failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update booking (admin)
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid booking ID'));
    }

    const booking = await updateBooking(id, req.body);
    res.json(success('Booking updated successfully', booking));
  } catch (err: any) {
    logError('BookingController', 'Update booking failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update booking status (admin)
export async function updateStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid booking ID'));
    }

    const { status, adminNotes } = req.body;
    const booking = await updateBookingStatus(id, status, adminNotes);
    
    res.json(success(`Booking status updated to ${status}`, booking));
  } catch (err: any) {
    logError('BookingController', 'Update booking status failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Cancel booking (user)
export async function cancel(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid booking ID'));
    }

    const booking = await cancelBooking(id, req.user.id);
    res.json(success('Booking cancelled successfully', booking));
  } catch (err: any) {
    logError('BookingController', 'Cancel booking failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Delete booking (admin)
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid booking ID'));
    }

    const result = await deleteBooking(id);
    res.json(success('Booking deleted successfully', result));
  } catch (err: any) {
    logError('BookingController', 'Delete booking failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}