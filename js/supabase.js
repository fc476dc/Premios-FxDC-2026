const SUPABASE_URL = "https://lgnordvbfhxryhmvsron.supabase.co";
const SUPABASE_KEY = "sb_publishable_qUT8K-skilDsJvLMlRow4Q_UQuRNYtE";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Obtener la cantidad de votos de cada nominado (por nominado_id)
async function obtenerResultados() {
    const { data, error } = await supabaseClient
        .rpc("obtener_resultados");

    if (error) {
        console.error("Error al obtener resultados:", error.message);
        return {};
    }

    const resultados = {};

    (data || []).forEach((fila) => {
        resultados[fila.nominado_id] = Number(fila.total_votos) || 0;
    });

    return resultados;
}