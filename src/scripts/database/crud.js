import { supabase } from './supabase.js';

export async function getGroqKey() {
    const { data, error } = await supabase
        .from("user_secrets")
        .select("groq_key")
        .maybeSingle();         

    if (error) throw error;
    return data?.groq_key ?? null;
}

export async function createConversation(title) {
    const { data, error } = await supabase
        .from("conversations")
        .insert({ title })      
        .select()
        .single();

    if (error) throw error;
    return data;             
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

    const { error } = await supabase
        .from("conversations")
        .delete()
        .eq("id", id);

    if (error) throw error;
}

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

    await supabase
        .from("conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", conversationId);
}
