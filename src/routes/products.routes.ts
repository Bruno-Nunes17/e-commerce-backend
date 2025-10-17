import { FastifyInstance } from 'fastify';
import { ProductsService } from '../services/productsService';
import { ProductInput } from '../types/types';

export async function productsRoutes(app: FastifyInstance) {
  const service = new ProductsService();

  app.get('/', async () => await service.listAll());
   app.post<{ Body: ProductInput }>('/', async (req, reply) => {
    const product = await service.create(req.body);
    return reply.code(201).send(product);
  });
}
