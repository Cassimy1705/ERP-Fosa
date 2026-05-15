import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://your-project-url.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "your-anon-key";

console.log("Supabase URL:", supabaseUrl);
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
