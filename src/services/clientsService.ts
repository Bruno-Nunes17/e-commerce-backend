import { supabase } from '../utils/supabaseClient.js';

export class ClientsService {
  async listAll() {
    const { data, error } = await supabase.from('clients').select('*');
    if (error) throw error;
    return data;
  }

  async create(body: { name: string; email: string }) {
    const { data, error } = await supabase.from('clients').insert(body).select().single();
    if (error) throw error;
    return data;
  }
}
