import { Router } from 'express';
import { category, categoryTree, product, products } from '../controllers/catalog.controller.js';

export const categoryRoutes = Router();
categoryRoutes.get('/', categoryTree);
categoryRoutes.get('/:slug', category);

export const productRoutes = Router();
productRoutes.get('/', products);
productRoutes.get('/:slug', product);
