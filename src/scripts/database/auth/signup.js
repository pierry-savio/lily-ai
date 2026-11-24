import { supabase } from '../supabase.js';

const name_input = document.getElementById("name_input");
const password_input = document.getElementById("password_input");
const email_input = document.getElementById("email_input");
const groq_input = document.getElementById("groq_input");
const register_btn = document.getElementById("register_btn");

// Register event
register_btn.addEventListener("click", async (event) => {
    event.preventDefault();

    const nome = name_input.value.trim();
    const email = email_input.value.trim();
    const password = password_input.value;
    const groq_api_key = groq_input.value.trim();

    if (!email || !password || !nome || !groq_api_key) {
        console.error('Preencha todos os campos!');
        return;
    }

    register_btn.disabled = true;

    try {
        await signUp(email, password, nome, groq_api_key);
    } catch (error) {
        console.error('Unexpected error:', error);
    } finally {
        register_btn.disabled = false;
    }
});

// Sign Up
async function signUp(email, password, nome, groq_api_key) {

    // 1. Criar usuário no Auth (o trigger cria o profile usando o nome)
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nome } }
    });

    if (error) {
        console.error('AUTH ERROR:', {
            message: error.message,
            status: error.status,
            code: error.code
        });
        return;
    }

    if (!data.user) {
        console.error('Usuário não foi criado!');
        return;
    }

    // 2. Verificar sessão
    if (!data.session) {
        console.error(
            'Nenhuma sessão criada. Verifique se Confirm Email está desativado.'
        );
        return;
    }

    const userId = data.user.id;
    console.log('Usuário autenticado:', userId);

    // 3. Salvar a chave Groq do usuário
    const { error: userSecretsError } = await supabase
        .from('user_secrets')
        .insert({
            user_id: userId,
            groq_key: groq_api_key
        });

    if (userSecretsError) {
        console.error('USER SECRETS ERROR:', {
            message: userSecretsError.message,
            code: userSecretsError.code,
            details: userSecretsError.details,
            hint: userSecretsError.hint
        });
        return;
    }

    console.log('Cadastro completo!');
}