import { Request, Response } from 'express';
import { getUserDonations, getDonationById, getAllDonations, createDonation, updateDonation, updateDonationStatus, deleteDonation } from '../services/donation.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Get current user's donations
export async function getMyDonations(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const donations = await getUserDonations(req.user.id);
    res.json(success('Donations retrieved', donations));
  } catch (err: any) {
    logError('DonationController', 'Get my donations failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get donation by ID
export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid donation ID'));
    }

    // For non-admin users, pass userId to verify ownership
    const userId = req.user?.role === 'ADMIN' ? undefined : req.user?.id;
    const donation = await getDonationById(id, userId);

    res.json(success('Donation retrieved', donation));
  } catch (err: any) {
    logError('DonationController', 'Get donation by ID failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get all donations with filters (admin)
export async function getAll(req: Request, res: Response) {
  try {
    const { status, celebrityId, userId, charity } = req.query;

    const filters: any = {};
    if (status && typeof status === 'string') filters.status = status;
    if (celebrityId && typeof celebrityId === 'string') filters.celebrityId = celebrityId;
    if (userId && typeof userId === 'string') filters.userId = userId;
    if (charity && typeof charity === 'string') filters.charity = charity;

    const donations = await getAllDonations(filters);
    res.json(success('All donations retrieved', donations));
  } catch (err: any) {
    logError('DonationController', 'Get all donations failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Create donation (can be anonymous)
export async function create(req: Request, res: Response) {
  try {
    // For authenticated users, pass userId
    const userId = req.user?.id;

    const donation = await createDonation(req.body, userId);
    res.status(201).json(success('Donation created successfully', donation));
  } catch (err: any) {
    logError('DonationController', 'Create donation failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update donation (admin)
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid donation ID'));
    }

    const donation = await updateDonation(id, req.body);
    res.json(success('Donation updated successfully', donation));
  } catch (err: any) {
    logError('DonationController', 'Update donation failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update donation status (admin)
export async function updateStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid donation ID'));
    }

    const { status, adminNotes } = req.body;
    const donation = await updateDonationStatus(id, { status, adminNotes });

    res.json(success(`Donation status updated to ${status}`, donation));
  } catch (err: any) {
    logError('DonationController', 'Update donation status failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Delete donation (admin)
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid donation ID'));
    }

    const result = await deleteDonation(id);
    res.json(success('Donation deleted successfully', result));
  } catch (err: any) {
    logError('DonationController', 'Delete donation failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}
