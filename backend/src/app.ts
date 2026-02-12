import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import 'dotenv/config';

import authRoutes from './modules/auth/auth.routes.js';
import paymentMethodRoutes from './modules/payment-methods/payment.method.routes.js';
import celebrityRoutes from './modules/celebrity/celebrity.routes.js';
import bookingRoutes from './modules/booking/booking.routes.js';
import donationRoutes from './modules/donation/donation.routes.js';
import fanCardRoutes from './modules/fan-cards/fan-card.routes.js';

import { notFound, errorHandler } from './middleware/error.middleware.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import { logInfo } from './utils/logger.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  })
);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Apply general rate limiting to ALL routes (after body parsing, before routes)
app.use(apiLimiter);

// Request logging
app.use((req, res, next) => {
  logInfo('HTTP', `${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/payment-methods', paymentMethodRoutes);
app.use('/api/celebrities', celebrityRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/fan-cards', fanCardRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
