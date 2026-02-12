import { Request, Response } from 'express';
import {
  getActivePaymentMethods,
  getAllPaymentMethods,
  getPaymentMethodById,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  togglePaymentMethodStatus,
  reorderPaymentMethods,
  forceDeletePaymentMethod
} from '../services/payment.method.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Get active payment methods (public)
export async function getActive(req: Request, res: Response) {
  try {
    const methods = await getActivePaymentMethods();
    res.json(success('Active payment methods retrieved', methods));
  } catch (err: any) {
    logError('PaymentMethodController', 'Get active failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get all payment methods (admin)
export async function getAll(req: Request, res: Response) {
  try {
    const methods = await getAllPaymentMethods();
    res.json(success('All payment methods retrieved', methods));
  } catch (err: any) {
    logError('PaymentMethodController', 'Get all failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Get by ID
export async function getById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid payment method ID'));
    }

    const method = await getPaymentMethodById(id);
    res.json(success('Payment method retrieved', method));
  } catch (err: any) {
    logError('PaymentMethodController', 'Get by ID failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Create (admin)
export async function create(req: Request, res: Response) {
  try {
    const method = await createPaymentMethod(req.body);
    res.status(201).json(success('Payment method created', method));
  } catch (err: any) {
    logError('PaymentMethodController', 'Create failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update (admin)
export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid payment method ID'));
    }

    const method = await updatePaymentMethod(id, req.body);
    res.json(success('Payment method updated', method));
  } catch (err: any) {
    logError('PaymentMethodController', 'Update failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Delete (admin)
export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid payment method ID'));
    }

    const method = await deletePaymentMethod(id);
    res.json(success('Payment method deleted', method));
  } catch (err: any) {
    logError('PaymentMethodController', 'Delete failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// In payment.method.controller.ts - Add forceDelete function
export async function forceDelete(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid payment method ID'));
    }

    const method = await forceDeletePaymentMethod(id);
    res.json(success('Payment method and all transactions deleted', method));
  } catch (err: any) {
    logError('PaymentMethodController', 'Force delete failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Toggle status (admin)
export async function toggleStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json(error('Invalid payment method ID'));
    }

    const method = await togglePaymentMethodStatus(id);
    const status = method.isActive ? 'activated' : 'deactivated';
    res.json(success(`Payment method ${status}`, method));
  } catch (err: any) {
    logError('PaymentMethodController', 'Toggle status failed', { id: req.params.id, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Reorder (admin)
export async function reorder(req: Request, res: Response) {
  try {
    const { items } = req.body;
    const methods = await reorderPaymentMethods(items);
    res.json(success('Payment methods reordered', methods));
  } catch (err: any) {
    logError('PaymentMethodController', 'Reorder failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}
