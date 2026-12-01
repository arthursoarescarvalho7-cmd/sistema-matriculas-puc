/**
 * Configuração de conexão com o Supabase.
 * Substitua SUPABASE_URL e SUPABASE_ANON_KEY pelas credenciais do seu projeto no Supabase Dashboard.
 */
export const SUPABASE_CONFIG = {
    url: window.ENV?.SUPABASE_URL || 'https://SEU-PROJETO.supabase.co',
    anonKey: window.ENV?.SUPABASE_ANON_KEY || 'SUA-CHAVE-ANON-PUBLICA-AQUI'
};

export function isSupabaseConfigured() {
    return (
        SUPABASE_CONFIG.url &&
        !SUPABASE_CONFIG.url.includes('SEU-PROJETO') &&
        SUPABASE_CONFIG.anonKey &&
        !SUPABASE_CONFIG.anonKey.includes('SUA-CHAVE-ANON')
    );
}
