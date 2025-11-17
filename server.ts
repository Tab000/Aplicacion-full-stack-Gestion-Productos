import express, { Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import productRoutes from './routes/products';

const app = express();
const PORT = process.env.API_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Products API',
      version: '1.0.0',
      description: 'API REST para gestión completa de productos con TypeScript + Express',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      schemas: {
        Product: {
          type: 'object',
          required: ['id', 'name', 'price', 'category', 'stock'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del producto',
              example: 1,
            },
            name: {
              type: 'string',
              description: 'Nombre del producto',
              example: 'Laptop Dell XPS 13',
            },
            description: {
              type: 'string',
              description: 'Descripción detallada del producto',
              example: 'Laptop ultraligera con procesador Intel i7',
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Precio del producto en USD',
              example: 1299.99,
            },
            category: {
              type: 'string',
              description: 'Categoría del producto',
              enum: ['Electrónica', 'Muebles', 'Ropa', 'Hogar', 'Deportes', 'Otros'],
              example: 'Electrónica',
            },
            stock: {
              type: 'integer',
              description: 'Cantidad disponible en stock',
              example: 15,
            },
            image: {
              type: 'string',
              description: 'URL de la imagen del producto',
              example: '/modern-laptop-workspace.png',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación del producto',
            },
          },
        },
        ProductInput: {
          type: 'object',
          required: ['name', 'price', 'category', 'stock'],
          properties: {
            name: {
              type: 'string',
              description: 'Nombre del producto',
              example: 'Laptop Dell XPS 13',
            },
            description: {
              type: 'string',
              description: 'Descripción detallada del producto',
              example: 'Laptop ultraligera con procesador Intel i7',
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Precio del producto en USD',
              example: 1299.99,
            },
            category: {
              type: 'string',
              description: 'Categoría del producto',
              enum: ['Electrónica', 'Muebles', 'Ropa', 'Hogar', 'Deportes', 'Otros'],
              example: 'Electrónica',
            },
            stock: {
              type: 'integer',
              description: 'Cantidad disponible en stock',
              example: 15,
            },
            image: {
              type: 'string',
              description: 'URL de la imagen del producto (opcional)',
              example: '/modern-laptop-workspace.png',
            },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Indica si la operación fue exitosa',
            },
            data: {
              description: 'Datos de la respuesta',
            },
            message: {
              type: 'string',
              description: 'Mensaje descriptivo',
            },
            total: {
              type: 'integer',
              description: 'Total de elementos (para listas)',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              description: 'Mensaje de error',
              example: 'Producto no encontrado',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Products',
        description: 'Endpoints para gestión de productos',
      },
      {
        name: 'Categories',
        description: 'Endpoints para gestión de categorías',
      },
    ],
  },
  apis: ['./routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api', productRoutes);

// Health check
app.get('/', (req: Request, res: Response) => {
  res.json({ 
    message: 'Products API is running',
    documentation: '/api-docs'
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
});
