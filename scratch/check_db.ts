import { supabase } from "./src/lib/supabase";

async function checkTable() {
  const { data, error } = await supabase.from("stock_mouvements").select("*").limit(1);
  if (error) {
    console.error("Table stock_mouvements does not exist or error:", error.message);
  } else {
    console.log("Table stock_mouvements exists.");
  }
}

checkTable();
