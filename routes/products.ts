import express, { Request, Response } from 'express';

const router = express.Router();

// In-memory database (mock data)
interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  createdAt: Date;
}

let products: Product[] = [
  {
    id: 1,
    name: 'Laptop Dell XPS 13',
    description: 'Laptop ultraligera con procesador Intel i7',
    price: 1299.99,
    category: 'Electrónica',
    stock: 15,
    createdAt: new Date(),
  },
  {
    id: 2,
    name: 'iPhone 15 Pro',
    description: 'Smartphone de última generación',
    price: 999.99,
    category: 'Electrónica',
    stock: 25,
    createdAt: new Date(),
  },
  {
    id: 3,
    name: 'Silla Ergonómica',
    description: 'Silla de oficina con soporte lumbar',
    price: 299.99,
    category: 'Muebles',
    stock: 8,
    createdAt: new Date(),
  },
  {
    id: 4,
    name: 'Auriculares Sony WH-1000XM5',
    description: 'Auriculares con cancelación de ruido',
    price: 349.99,
    category: 'Electrónica',
    stock: 3,
    createdAt: new Date(),
  },
];

let nextId = 5;

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Obtener todos los productos
 *     description: Retorna una lista completa de todos los productos disponibles en el sistema
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Lista de productos obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     total:
 *                       type: integer
 *                       example: 4
 *             example:
 *               success: true
 *               data:
 *                 - id: 1
 *                   name: "Laptop Dell XPS 13"
 *                   description: "Laptop ultraligera con procesador Intel i7"
 *                   price: 1299.99
 *                   category: "Electrónica"
 *                   stock: 15
 *                   createdAt: "2024-01-15T10:30:00Z"
 *               total: 4
 */
router.get('/products', (req: Request, res: Response) => {
  res.json({ success: true, data: products, total: products.length });
});

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crear un nuevo producto
 *     description: Crea un nuevo producto en el sistema. Todos los campos marcados como requeridos son obligatorios.
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       description: Datos del producto a crear
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *           example:
 *             name: "MacBook Pro 16"
 *             description: "Laptop profesional con chip M3 Pro"
 *             price: 2499.99
 *             category: "Electrónica"
 *             stock: 10
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Product'
 *             example:
 *               success: true
 *               data:
 *                 id: 5
 *                 name: "MacBook Pro 16"
 *                 description: "Laptop profesional con chip M3 Pro"
 *                 price: 2499.99
 *                 category: "Electrónica"
 *                 stock: 10
 *                 createdAt: "2024-01-20T14:30:00Z"
 *       400:
 *         description: Error de validación - Faltan campos requeridos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Faltan campos requeridos: name, price, category, stock"
 */
router.post('/products', (req: Request, res: Response) => {
  const { name, description, price, category, stock } = req.body;
  
  if (!name || price === undefined || price === null || !category || stock === undefined || stock === null) {
    return res.status(400).json({ 
      success: false, 
      message: 'Faltan campos requeridos: name, price, category, stock' 
    });
  }
  
  const priceNum = parseFloat(price);
  const stockNum = parseInt(stock);
  
  if (isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'El precio debe ser un número válido mayor o igual a 0' 
    });
  }
  
  if (isNaN(stockNum) || stockNum < 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'El stock debe ser un número válido mayor o igual a 0' 
    });
  }
  
  const newProduct: Product = {
    id: nextId++,
    name: name.trim(),
    description: description ? description.trim() : '',
    price: priceNum,
    category: category.trim(),
    stock: stockNum,
    createdAt: new Date(),
  };
  
  products.push(newProduct);
  res.status(201).json({ success: true, data: newProduct });
});

/**
 * @swagger
 * /api/products/search:
 *   get:
 *     summary: Buscar productos por nombre o descripción
 *     description: Realiza una búsqueda de productos que coincidan con el término de búsqueda en el nombre o descripción (búsqueda case-insensitive)
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         description: Término de búsqueda
 *         schema:
 *           type: string
 *           example: "laptop"
 *     responses:
 *       200:
 *         description: Resultados de la búsqueda
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     query:
 *                       type: string
 *                       example: "laptop"
 *             example:
 *               success: true
 *               data:
 *                 - id: 1
 *                   name: "Laptop Dell XPS 13"
 *                   description: "Laptop ultraligera con procesador Intel i7"
 *                   price: 1299.99
 *                   category: "Electrónica"
 *                   stock: 15
 *               total: 1
 *               query: "laptop"
 */
router.get('/products/search', (req: Request, res: Response) => {
  const query = (req.query.q as string)?.toLowerCase() || '';
  
  if (!query) {
    return res.status(400).json({ 
      success: false, 
      message: 'Parámetro de búsqueda "q" es requerido' 
    });
  }
  
  const results = products.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.description.toLowerCase().includes(query)
  );
  
  res.json({ success: true, data: results, total: results.length, query });
});

/**
 * @swagger
 * /api/products/low-stock:
 *   get:
 *     summary: Obtener productos con stock bajo
 *     description: Retorna todos los productos que tienen un stock menor a 10 unidades (umbral configurable)
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Lista de productos con stock bajo
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     threshold:
 *                       type: integer
 *                       description: Umbral de stock bajo
 *                       example: 10
 */
router.get('/products/low-stock', (req: Request, res: Response) => {
  const lowStockProducts = products.filter(p => p.stock < 10);
  
  res.json({ 
    success: true, 
    data: lowStockProducts, 
    total: lowStockProducts.length,
    threshold: 10
  });
});

/**
 * @swagger
 * /api/products/stats:
 *   get:
 *     summary: Obtener estadísticas de productos
 *     description: Retorna estadísticas agregadas de todos los productos incluyendo totales, promedios y valores
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         totalProducts:
 *                           type: integer
 *                           description: Total de productos
 *                         totalValue:
 *                           type: number
 *                           description: Valor total del inventario (precio * stock)
 *                         averagePrice:
 *                           type: number
 *                           description: Precio promedio de los productos
 *                         totalStock:
 *                           type: integer
 *                           description: Total de unidades en stock
 *                         categories:
 *                           type: integer
 *                           description: Número de categorías únicas
 *             example:
 *               success: true
 *               data:
 *                 totalProducts: 4
 *                 totalValue: 52499.60
 *                 averagePrice: 749.99
 *                 totalStock: 51
 *                 categories: 2
 */
router.get('/products/stats', (req: Request, res: Response) => {
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const avgPrice = products.reduce((sum, p) => sum + p.price, 0) / totalProducts;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  
  res.json({
    success: true,
    data: {
      totalProducts,
      totalValue: parseFloat(totalValue.toFixed(2)),
      averagePrice: parseFloat(avgPrice.toFixed(2)),
      totalStock,
      categories: [...new Set(products.map(p => p.category))].length,
    }
  });
});

/**
 * @swagger
 * /api/products/category/{category}:
 *   get:
 *     summary: Obtener productos por categoría
 *     description: Retorna todos los productos que pertenecen a una categoría específica (búsqueda case-insensitive)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         description: Nombre de la categoría
 *         schema:
 *           type: string
 *           example: "Electrónica"
 *     responses:
 *       200:
 *         description: Lista de productos de la categoría
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     category:
 *                       type: string
 */
router.get('/products/category/:category', (req: Request, res: Response) => {
  const category = req.params.category.toLowerCase();
  const results = products.filter(p => p.category.toLowerCase() === category);
  
  res.json({ success: true, data: results, total: results.length, category });
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Obtener un producto por ID
 *     description: Retorna los detalles de un producto específico usando su ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID único del producto
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Producto encontrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Product'
 *             example:
 *               success: true
 *               data:
 *                 id: 1
 *                 name: "Laptop Dell XPS 13"
 *                 description: "Laptop ultraligera con procesador Intel i7"
 *                 price: 1299.99
 *                 category: "Electrónica"
 *                 stock: 15
 *                 createdAt: "2024-01-15T10:30:00Z"
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Producto no encontrado"
 */
router.get('/products/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ 
      success: false, 
      message: 'ID debe ser un número válido' 
    });
  }
  
  const product = products.find(p => p.id === id);
  
  if (!product) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  
  res.json({ success: true, data: product });
});

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Actualizar un producto completo
 *     description: Actualiza todos los campos de un producto existente. El ID no puede ser modificado.
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del producto a actualizar
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       description: Datos actualizados del producto
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *           example:
 *             name: "Laptop Dell XPS 13 (Actualizada)"
 *             description: "Laptop ultraligera con procesador Intel i7 - Modelo 2024"
 *             price: 1399.99
 *             category: "Electrónica"
 *             stock: 20
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Product'
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/products/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  
  const updatedProduct: Product = {
    ...products[index],
    ...req.body,
    id,
  };
  
  products[index] = updatedProduct;
  res.json({ success: true, data: updatedProduct });
});

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Eliminar un producto
 *     description: Elimina permanentemente un producto del sistema. Esta acción no se puede deshacer.
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del producto a eliminar
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Product'
 *                     message:
 *                       type: string
 *                       example: "Producto eliminado exitosamente"
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/products/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  
  const deletedProduct = products.splice(index, 1)[0];
  res.json({ success: true, data: deletedProduct, message: 'Producto eliminado exitosamente' });
});

/**
 * @swagger
 * /api/products/category/{category}:
 *   get:
 *     summary: Obtener productos por categoría
 *     description: Retorna todos los productos que pertenecen a una categoría específica (búsqueda case-insensitive)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         description: Nombre de la categoría
 *         schema:
 *           type: string
 *           example: "Electrónica"
 *     responses:
 *       200:
 *         description: Lista de productos de la categoría
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     category:
 *                       type: string
 */
router.get('/products/category/:category', (req: Request, res: Response) => {
  const category = req.params.category.toLowerCase();
  const results = products.filter(p => p.category.toLowerCase() === category);
  
  res.json({ success: true, data: results, total: results.length, category });
});

/**
 * @swagger
 * /api/products/{id}/stock:
 *   patch:
 *     summary: Actualizar solo el stock de un producto
 *     description: Actualiza únicamente la cantidad en stock de un producto sin modificar otros campos
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del producto
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       description: Nueva cantidad de stock
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [stock]
 *             properties:
 *               stock:
 *                 type: integer
 *                 description: Nueva cantidad en stock
 *                 example: 25
 *     responses:
 *       200:
 *         description: Stock actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Product'
 *       400:
 *         description: Campo stock requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.patch('/products/:id/stock', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { stock } = req.body;
  const product = products.find(p => p.id === id);
  
  if (!product) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  
  if (stock === undefined) {
    return res.status(400).json({ success: false, message: 'Campo stock requerido' });
  }
  
  product.stock = parseInt(stock);
  res.json({ success: true, data: product });
});

/**
 * @swagger
 * /api/products/low-stock:
 *   get:
 *     summary: Obtener productos con stock bajo
 *     description: Retorna todos los productos que tienen un stock menor a 10 unidades (umbral configurable)
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Lista de productos con stock bajo
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     threshold:
 *                       type: integer
 *                       description: Umbral de stock bajo
 *                       example: 10
 */
router.get('/products/low-stock', (req: Request, res: Response) => {
  const lowStockProducts = products.filter(p => p.stock < 10);
  
  res.json({ 
    success: true, 
    data: lowStockProducts, 
    total: lowStockProducts.length,
    threshold: 10
  });
});

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Obtener todas las categorías únicas
 *     description: Retorna una lista de todas las categorías disponibles en el sistema sin duplicados
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Lista de categorías obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["Electrónica", "Muebles", "Ropa"]
 */
router.get('/categories', (req: Request, res: Response) => {
  const categories = [...new Set(products.map(p => p.category))];
  
  res.json({ 
    success: true, 
    data: categories, 
    total: categories.length 
  });
});

/**
 * @swagger
 * /api/products/stats:
 *   get:
 *     summary: Obtener estadísticas de productos
 *     description: Retorna estadísticas agregadas de todos los productos incluyendo totales, promedios y valores
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         totalProducts:
 *                           type: integer
 *                           description: Total de productos
 *                         totalValue:
 *                           type: number
 *                           description: Valor total del inventario (precio * stock)
 *                         averagePrice:
 *                           type: number
 *                           description: Precio promedio de los productos
 *                         totalStock:
 *                           type: integer
 *                           description: Total de unidades en stock
 *                         categories:
 *                           type: integer
 *                           description: Número de categorías únicas
 *             example:
 *               success: true
 *               data:
 *                 totalProducts: 4
 *                 totalValue: 52499.60
 *                 averagePrice: 749.99
 *                 totalStock: 51
 *                 categories: 2
 */
router.get('/products/stats', (req: Request, res: Response) => {
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const avgPrice = products.reduce((sum, p) => sum + p.price, 0) / totalProducts;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  
  res.json({
    success: true,
    data: {
      totalProducts,
      totalValue: parseFloat(totalValue.toFixed(2)),
      averagePrice: parseFloat(avgPrice.toFixed(2)),
      totalStock,
      categories: [...new Set(products.map(p => p.category))].length,
    }
  });
});

export default router;
