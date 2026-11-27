//CONNECTION
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
    'https://ghykpchhgiyoyieqjoio.supabase.co',
    'sb_publishable_yQLnYNdLG86lOdO6ZknFjQ_xUH0XSsa'
);