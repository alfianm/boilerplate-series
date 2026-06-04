import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { corsOptions } from './config/cors';
import { isProduction, isTest } from './config/env';
import { swaggerSpec } from './config/swagger';
import { authMiddleware } from './middleware/auth.middleware';
import { errorMiddleware } from './middleware/error.middleware';
import { notFoundMiddleware } from './middleware/not-found.middleware';
import { rateLimiter } from './middleware/rate-limit.middleware';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import rolesRoutes from './modules/roles/roles.routes';
import { sendSuccess } from './utils/response';
import { morganStream } from './utils/logger';

export const createApp = (): Express => {
  const app = express();

  app.set('trust proxy', 1);

  // 1. Security headers
  app.use(helmet());
  // 2. CORS whitelist
  app.use(cors(corsOptions));
  // 3. Body parsers
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  // 4. Cookie parser (untuk refreshToken)
  app.use(cookieParser());
  // 5. HTTP logging (skip saat test untuk menjaga output bersih)
  if (!isTest) {
    app.use(morgan(isProduction ? 'combined' : 'dev', { stream: morganStream }));
  }

  // Healthcheck
  app.get('/health', (_req, res) => {
    sendSuccess(res, {
      statusCode: 200,
      message: 'Service healthy',
      data: { status: 'ok', uptime: process.uptime() },
    });
  });

  // Swagger UI
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      explorer: true,
      customSiteTitle: 'bp-be-express API Docs',
    }),
  );
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // 6. Rate limiter (sebelum routes)
  const apiRouter = express.Router();
  apiRouter.use(rateLimiter);

  apiRouter.use('/auth', authRoutes);
  apiRouter.use('/users', usersRoutes);
  apiRouter.use('/roles', rolesRoutes);

  // Endpoint protected sample
  apiRouter.get('/profile', authMiddleware, (req, res) => {
    sendSuccess(res, {
      statusCode: 200,
      message: 'Profile data',
      data: { user: req.user },
    });
  });

  app.use('/api/v1', apiRouter);

  // 7. 404 handler
  app.use(notFoundMiddleware);
  // 8. Global error handler (paling akhir)
  app.use(errorMiddleware);

  return app;
};

export default createApp;
