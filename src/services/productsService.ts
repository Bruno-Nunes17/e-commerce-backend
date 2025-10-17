import { supabase } from '../utils/supabaseClient.js';

export class ProductsService {
  async listAll() {
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;
    return data;
  }

  async create(body: { name: string; price: number; stock: number; description?: string }) {
    const { data, error } = await supabase.from('products').insert(body).select().single();
    if (error) throw error;
    return data;
  }
}
