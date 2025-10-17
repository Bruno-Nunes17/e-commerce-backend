import { supabase } from "../utils/supabaseClient.js";

export class OrdersService {

  async listAll() {
    const { data, error } = await supabase.from("v_order_summary").select("*");
    if (error) throw error;
    return data;
  }


  async create(body: {
    client_id: string;
    items: { product_id: string; quantity: number; price: number }[];
  }) {

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({ client_id: body.client_id })
      .select()
      .single();
    if (orderError) throw orderError;


    for (const item of body.items) {
      const { error } = await supabase.from("order_items").insert({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.price,
      });
      if (error) throw error;
    }

    await supabase.functions.invoke("send-confirmation-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        record: {
          id: order.id,
          client_email: "cliente@email.com",
        },
      }),
    });

    return order;
  }

  async exportOrdersCSV() {
    const { data, error } = await supabase.functions.invoke("export-orders-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    if (error) {
      throw new Error(`Erro ao exportar CSV: ${error.message}`);
    }

    return data as string;
  }
}
