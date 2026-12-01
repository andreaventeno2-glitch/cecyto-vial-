
// Configuración de Supabase para CECYTO Vial.
// Pega aquí tu Project URL y tu Publishable key.
// Nunca coloques una clave service_role o secret.

const SUPABASE_URL = "https://yopbxqbaviitntvqukrb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_FhEshQbUrnoFKX9u3NIZVA_pb8VEQ5S";

let supabaseClient = null;

if (
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PEGA_AQUI") &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_ANON_KEY.includes("PEGA_AQUI")
) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );
}