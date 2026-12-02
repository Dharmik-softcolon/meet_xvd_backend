import express, { type Application, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import historyRoutes from './routes/historyRoutes.js';
import counterRoutes from './routes/counterRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import appConfigRoutes from './routes/appConfigRoutes.js';
import trendsRoutes from './routes/trendsRoutes.js';

const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Trust proxy for correct IP detection
app.set('trust proxy', true);

// Routes
app.use('/api/history', historyRoutes);
app.use('/api/counter', counterRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/app', appConfigRoutes);
app.use('/api/trends', trendsRoutes);

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
  });
});

// Centralized Error Handling
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

export default app;
