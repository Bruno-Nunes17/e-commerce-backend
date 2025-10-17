import { FastifyInstance } from "fastify";
import { OrdersService } from "../services/ordersService";
import { OrderInput } from "../types/types";

export async function ordersRoutes(app: FastifyInstance) {
  const service = new OrdersService();

  app.get("/", async () => await service.listAll());
  app.post<{ Body: OrderInput }>("/", async (req, reply) => {
    const order = await service.create(req.body);
    return reply.code(201).send(order);
  });
  app.get("/export", async () => await service.exportOrdersCSV());
}
