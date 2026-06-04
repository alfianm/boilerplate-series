import path from 'node:path';
import swaggerJsdoc, { type Options } from 'swagger-jsdoc';
import { env } from './env';

const swaggerDefinition: Options['definition'] = {
  openapi: '3.0.3',
  info: {
    title: 'bp-be-express API',
    version: '1.0.0',
    description:
      'Express.js Backend Boilerplate yang mengimplementasikan API Contract Standard (Universal Boilerplate Series).',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}/api/v1`,
      description: 'Local server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string', nullable: true },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['ADMIN', 'USER'] },
          isVerified: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: {},
          meta: {
            type: 'object',
            properties: {
              page: { type: 'integer' },
              limit: { type: 'integer' },
              total: { type: 'integer' },
              totalPages: { type: 'integer' },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
};

const apiGlob = path.resolve(__dirname, '../modules/**/*.routes.{ts,js}');

export const swaggerSpec = swaggerJsdoc({
  definition: swaggerDefinition,
  apis: [apiGlob],
});
