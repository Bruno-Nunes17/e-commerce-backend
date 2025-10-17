export interface ClientInput {
  name: string;
  email: string;
}

export interface ProductInput {
  name: string;
  description?: string;
  price: number;
  stock: number;
}

export interface OrderItemInput {
  product_id: string;
  quantity: number;
  price: number;
}

export interface OrderInput {
  client_id: string;
  items: OrderItemInput[];
}
