import { Request, Response } from 'express';
import { getUserFanCards, getFanCardById, getAllFanCards, createFanCard, updateFanCard, updateFanCardStatus, updateShippingStatus, deleteFanCard } from '../services/fan-card.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Get current user's fan cards
export async function getMyFanCards(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const fanCards = await getUserFanCards(req.user.id);
    res.json(success('Fan cards retrieved', fanCards));
  } catch (err: any) {
    logError('FanCardController', 'Get my fan cards failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get fan card by ID
export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid fan card ID'));
    }

    // For non-admin users, pass userId to verify ownership
    const userId = req.user?.role === 'ADMIN' ? undefined : req.user?.id;
    const fanCard = await getFanCardById(id, userId);

    res.json(success('Fan card retrieved', fanCard));
  } catch (err: any) {
    logError('FanCardController', 'Get fan card by ID failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get all fan cards with filters (admin)
export async function getAll(req: Request, res: Response) {
  try {
    const { status, celebrityId, userId, tier, cardShipped } = req.query;

    const filters: any = {};
    if (status && typeof status === 'string') filters.status = status;
    if (celebrityId && typeof celebrityId === 'string') filters.celebrityId = celebrityId;
    if (userId && typeof userId === 'string') filters.userId = userId;
    if (tier && typeof tier === 'string') filters.tier = tier;
    if (cardShipped !== undefined) filters.cardShipped = cardShipped;

    const fanCards = await getAllFanCards(filters);
    res.json(success('All fan cards retrieved', fanCards));
  } catch (err: any) {
    logError('FanCardController', 'Get all fan cards failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Create fan card
export async function create(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const fanCard = await createFanCard(req.body, req.user.id);
    res.status(201).json(success('Fan card purchased successfully', fanCard));
  } catch (err: any) {
    logError('FanCardController', 'Create fan card failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update fan card (admin)
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid fan card ID'));
    }

    const fanCard = await updateFanCard(id, req.body);
    res.json(success('Fan card updated successfully', fanCard));
  } catch (err: any) {
    logError('FanCardController', 'Update fan card failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update fan card status (admin)
export async function updateStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid fan card ID'));
    }

    const { status, adminNotes } = req.body;
    const fanCard = await updateFanCardStatus(id, { status, adminNotes });

    res.json(success(`Fan card status updated to ${status}`, fanCard));
  } catch (err: any) {
    logError('FanCardController', 'Update fan card status failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update shipping status (admin)
export async function markAsShipped(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid fan card ID'));
    }

    const { trackingNumber, adminNotes } = req.body;
    const fanCard = await updateShippingStatus(id, {
      trackingNumber,
      adminNotes,
      cardShipped: true
    });

    res.json(success('Fan card marked as shipped', fanCard));
  } catch (err: any) {
    logError('FanCardController', 'Mark as shipped failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Delete fan card (admin)
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid fan card ID'));
    }

    const result = await deleteFanCard(id);
    res.json(success('Fan card deleted successfully', result));
  } catch (err: any) {
    logError('FanCardController', 'Delete fan card failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}
