import { supabase } from '../supabase.js';
import { show_message, translate_auth_error } from '../../util/utils.js';

const email_input = document.getElementById("email_input");
const password_input = document.getElementById("password_input");
const login_btn = document.getElementById("login_btn");
const form_message = document.getElementById("form_message");

// Caminho relativo a src/pages/login.html
const CHAT_PAGE = "../../index.html";

// Se já estiver logado, vai direto para o chat
const { data: { session } } = await supabase.auth.getSession();
if (session) window.location.replace(CHAT_PAGE);

// Login event
login_btn.addEventListener("click", async (event) => {
    event.preventDefault();

    const email = email_input.value.trim();
    const password = password_input.value;

    if (!email || !password) {
        show_message(form_message, "Preencha todos os campos!", "error");
        return;
    }

    login_btn.disabled = true;
    show_message(form_message, "Entrando...", "success");

    try {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            console.error("LOGIN ERROR:", error);
            show_message(form_message, translate_auth_error(error), "error");
            return;
        }

        window.location.href = CHAT_PAGE;
    } catch (error) {
        console.error("Unexpected error:", error);
        show_message(form_message, "Algo deu errado. Tente novamente.", "error");
    } finally {
        login_btn.disabled = false;
    }
});

// Enter dentro dos campos também faz login
[email_input, password_input].forEach((input) => {
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") login_btn.click();
    });
});
