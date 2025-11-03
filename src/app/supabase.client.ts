import { createClient } from '@supabase/supabase-js';
import { environment ,Environment } from '../environments/environment';

export const supabase = createClient(
  environment.supabaseUrl,
  environment.supabaseKey
);
