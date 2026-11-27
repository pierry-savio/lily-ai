import { supabase } from '../supabase.js';
import { show_message, translate_auth_error } from '../../util/utils.js';

const name_input = document.getElementById("name_input");
const password_input = document.getElementById("password_input");
const email_input = document.getElementById("email_input");
const groq_input = document.getElementById("groq_input");
const register_btn = document.getElementById("register_btn");
const form_message = document.getElementById("form_message");

// Caminho relativo a src/pages/register.html
const CHAT_PAGE = "../../index.html";

// Register event
register_btn.addEventListener("click", async (event) => {
    event.preventDefault();

    const nome = name_input.value.trim();
    const email = email_input.value.trim();
    const password = password_input.value;
    const groq_api_key = groq_input.value.trim();

    if (!email || !password || !nome || !groq_api_key) {
        show_message(form_message, "Preencha todos os campos!", "error");
        return;
    }

    if (password.length < 6) {
        show_message(form_message, "A senha precisa ter pelo menos 6 caracteres.", "error");
        return;
    }

    register_btn.disabled = true;
    show_message(form_message, "Criando sua conta...", "success");

    try {
        const ok = await signUp(email, password, nome, groq_api_key);

        if (ok) {
            show_message(form_message, "Cadastro completo! Entrando...", "success");
            setTimeout(() => (window.location.href = CHAT_PAGE), 800);
        }
    } catch (error) {
        console.error("Unexpected error:", error);
        show_message(form_message, "Algo deu errado. Tente novamente.", "error");
    } finally {
        register_btn.disabled = false;
    }
});

// Sign Up (retorna true se tudo deu certo)
async function signUp(email, password, nome, groq_api_key) {

    // 1. Criar usuário no Auth (o trigger cria o profile usando o nome)
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nome } }
    });

    if (error) {
        console.error("AUTH ERROR:", {
            message: error.message,
            status: error.status,
            code: error.code
        });
        show_message(form_message, translate_auth_error(error), "error");
        return false;
    }

    if (!data.user) {
        show_message(form_message, "Não foi possível criar o usuário.", "error");
        return false;
    }

    // 2. Verificar sessão
    // Sem sessão = "Confirm email" está ligado no Supabase. Sem sessão, o RLS bloqueia
    // o insert em user_secrets. Para estudar, desative em Authentication > Providers > Email.
    if (!data.session) {
        console.error("Nenhuma sessão criada. Verifique se Confirm Email está desativado.");
        show_message(
            form_message,
            "Conta criada, mas é preciso confirmar o email antes de entrar.",
            "error"
        );
        return false;
    }

    // 3. Salvar a chave Groq do usuário
    const { error: userSecretsError } = await supabase
        .from("user_secrets")
        .insert({
            user_id: data.user.id,
            groq_key: groq_api_key
        });

    if (userSecretsError) {
        console.error("USER SECRETS ERROR:", {
            message: userSecretsError.message,
            code: userSecretsError.code,
            details: userSecretsError.details,
            hint: userSecretsError.hint
        });
        show_message(form_message, "Não foi possível salvar sua chave Groq.", "error");
        return false;
    }

    return true;
}
