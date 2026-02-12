import { Request, Response } from 'express';
import {
  getActiveCelebrities,
  getCelebrityBySlug,
  getAllCelebrities,
  getCelebrityById,
  createCelebrity,
  updateCelebrity,
  forceDeleteCelebrity,
  deleteCelebrity,
  toggleCelebrityStatus,
  toggleFeaturedStatus
} from '../services/celebrity.method.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Get active celebrities (public)
export async function getActive(req: Request, res: Response) {
  try {
    const celebrities = await getActiveCelebrities();
    res.json(success('Active celebrities retrieved', celebrities));
  } catch (err: any) {
    logError('CelebrityController', 'Get active failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get celebrity by slug (public)
export async function getBySlug(req: Request, res: Response) {
  try {
    const { slug } = req.params;
    if (!slug || Array.isArray(slug)) {
      return res.status(400).json(error('Invalid celebrity slug'));
    }

    const celebrity = await getCelebrityBySlug(slug);
    res.json(success('Celebrity retrieved', celebrity));
  } catch (err: any) {
    logError('CelebrityController', 'Get by slug failed', { slug: req.params.slug, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get all celebrities including inactive (admin)
export async function getAll(req: Request, res: Response) {
  try {
    const celebrities = await getAllCelebrities();
    res.json(success('All celebrities retrieved', celebrities));
  } catch (err: any) {
    logError('CelebrityController', 'Get all failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get celebrity by ID (admin)
export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid celebrity ID'));
    }

    const celebrity = await getCelebrityById(id);
    res.json(success('Celebrity retrieved', celebrity));
  } catch (err: any) {
    logError('CelebrityController', 'Get by ID failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Create celebrity (admin)
export async function create(req: Request, res: Response) {
  try {
    const celebrity = await createCelebrity(req.body);
    res.status(201).json(success('Celebrity created', celebrity));
  } catch (err: any) {
    logError('CelebrityController', 'Create failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update celebrity (admin)
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid celebrity ID'));
    }

    const celebrity = await updateCelebrity(id, req.body);
    res.json(success('Celebrity updated', celebrity));
  } catch (err: any) {
    logError('CelebrityController', 'Update failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Delete celebrity (admin - only if no transactions)
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid celebrity ID'));
    }

    const result = await deleteCelebrity(id);
    res.json(success('Celebrity deleted', result));
  } catch (err: any) {
    logError('CelebrityController', 'Delete failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Force delete celebrity (admin - deletes everything)
export async function forceDelete(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid celebrity ID'));
    }

    const result = await forceDeleteCelebrity(id);
    res.json(success('Celebrity and all related records deleted', result));
  } catch (err: any) {
    logError('CelebrityController', 'Force delete failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Toggle active/inactive status (admin)
export async function toggleStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid celebrity ID'));
    }

    const celebrity = await toggleCelebrityStatus(id);
    const status = celebrity.isActive ? 'activated' : 'deactivated';
    res.json(success(`Celebrity ${status}`, celebrity));
  } catch (err: any) {
    logError('CelebrityController', 'Toggle status failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Toggle featured status (admin)
export async function toggleFeatured(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid celebrity ID'));
    }

    const celebrity = await toggleFeaturedStatus(id);
    const status = celebrity.isFeatured ? 'featured' : 'unfeatured';
    res.json(success(`Celebrity ${status}`, celebrity));
  } catch (err: any) {
    logError('CelebrityController', 'Toggle featured failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}
