import { supabase } from './supabase.js';

// Padrão de todas as funções:
// from(tabela) -> operação (select/insert/update/delete) -> filtros -> { data, error }
// O RLS no banco garante que cada usuário só enxerga/altera o que é dele.

// ---------- CHAVE GROQ ----------
export async function getGroqKey() {
    const { data, error } = await supabase
        .from("user_secrets")
        .select("groq_key")
        .maybeSingle();            // null se o usuário ainda não tem chave

    if (error) throw error;
    return data?.groq_key ?? null;
}

// ---------- CONVERSAS ----------
export async function createConversation(title) {
    const { data, error } = await supabase
        .from("conversations")
        .insert({ title })         // user_id é preenchido pelo banco (default auth.uid())
        .select()
        .single();

    if (error) throw error;
    return data;                   // data.id = id da conversa
}

export async function listConversations() {
    const { data, error } = await supabase
        .from("conversations")
        .select("id, title, updated_at")
        .order("updated_at", { ascending: false });

    if (error) throw error;
    return data;
}

export async function deleteConversation(id) {
    // as mensagens somem junto (on delete cascade)
    const { error } = await supabase
        .from("conversations")
        .delete()
        .eq("id", id);

    if (error) throw error;
}

// ---------- MENSAGENS ----------
export async function getMessages(conversationId) {
    const { data, error } = await supabase
        .from("messages")
        .select("role, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

    if (error) throw error;
    return data;
}

export async function saveMessage(conversationId, role, content) {
    const { error } = await supabase
        .from("messages")
        .insert({ conversation_id: conversationId, role, content });

    if (error) throw error;

    // Joga a conversa para o topo da lista
    await supabase
        .from("conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", conversationId);
}
