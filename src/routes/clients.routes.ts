import { FastifyInstance } from 'fastify';
import { ClientsService } from '../services/clientsService';
import { ClientInput } from '../types/types';

export async function clientsRoutes(app: FastifyInstance) {
  const service = new ClientsService();

  app.get('/', async (req, reply) => {
    const clients = await service.listAll();
    return reply.send(clients);
  });

  app.post<{ Body: ClientInput }>('/', async (req, reply) => {
    const client = await service.create(req.body);
    return reply.code(201).send(client);
  });
}
