import { supabase } from '../supabase.js';

// Caminho relativo à página que importa este arquivo (index.html, na raiz do projeto)
const LOGIN_PAGE = './src/pages/login.html';

// Garante que existe um usuário logado. Se não existir, manda para o login.
export async function requireSession() {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        window.location.replace(LOGIN_PAGE);
        return null;
    }
    return session;
}

// Encerra a sessão e volta para o login
export async function logout() {
    await supabase.auth.signOut();
    window.location.replace(LOGIN_PAGE);
}
