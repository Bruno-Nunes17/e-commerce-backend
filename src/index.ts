import Fastify from 'fastify';
import { clientsRoutes } from './routes/clients.routes.js';
import { productsRoutes } from './routes/products.routes.js';
import { ordersRoutes } from './routes/orders.routes.js';
import dotenv from 'dotenv';
dotenv.config();

const app = Fastify({ logger: true });

app.get('/', async (request, reply) => {
  return { message: 'Server is running 🚀' };
});

app.register(clientsRoutes, { prefix: '/clients' });
app.register(productsRoutes, { prefix: '/products' });
app.register(ordersRoutes, { prefix: '/orders' });

const start = async () => {
  try {
    await app.listen({ port: Number(process.env.PORT) || 3333, host: '0.0.0.0' });
    console.log('🚀 Server running...');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
