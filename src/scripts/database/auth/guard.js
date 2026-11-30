import { supabase } from '../supabase.js';

const LOGIN_PAGE = './src/pages/login.html';

export async function requireSession() {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        window.location.replace(LOGIN_PAGE);
        return null;
    }
    return session;
}

export async function logout() {
    await supabase.auth.signOut();
    window.location.replace(LOGIN_PAGE);
}
