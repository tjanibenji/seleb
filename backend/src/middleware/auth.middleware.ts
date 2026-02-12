import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth.js';
import { responses } from '../utils/apiResponse.js';

// Middleware to verify JWT access token
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Get token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(responses.unauthorized());
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix

  if (!token) {
    return res.status(401).json(responses.unauthorized());
  }

  // Verify the token
  const decoded = verifyToken(token, false);

  if (!decoded || typeof decoded !== 'object') {
    return res.status(401).json(responses.unauthorized());
  }

  // Check if decoded has required properties
  if (!('userId' in decoded) || !('email' in decoded) || !('role' in decoded)) {
    return res.status(401).json(responses.unauthorized());
  }

  // Attach user info to request (types from express.d.ts)
  req.user = {
    id: String(decoded.userId),
    email: String(decoded.email),
    role: String(decoded.role)
  };

  next();
}

// Middleware to require specific role
export function requireRole(allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json(responses.unauthorized());
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json(responses.forbidden());
    }

    next();
  };
}

// auth.middleware.ts - add optional version
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const decoded = verifyToken(token, false);

      if (decoded && typeof decoded === 'object' && 'userId' in decoded && 'email' in decoded && 'role' in decoded) {
        // Set user if token valid
        req.user = {
          id: String(decoded.userId),
          email: String(decoded.email),
          role: String(decoded.role)
        };
      } else {
        // Invalid token structure - leave user undefined (don't set to undefined)
        // req.user remains undefined (which is fine for optional property)
      }
    } catch (error) {
      // Invalid token - leave user undefined
      // Don't set req.user = undefined
    }
  } else {
    // No token - leave user undefined
    // Don't set req.user = undefined
  }

  next();
}
