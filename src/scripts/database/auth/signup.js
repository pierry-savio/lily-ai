import { supabase } from '../supabase.js';

const name_input = document.getElementById("name_input");
const password_input = document.getElementById("password_input");
const email_input = document.getElementById("email_input");
const groq_input = document.getElementById("groq_input");
const register_btn = document.getElementById("register_btn");

register_btn.addEventListener("click", () =>{
    signUp(email_input.value, password_input.value, name_input.value);
});

async function signUp(email, password, nome) {

    const { data, error } = await supabase.auth.signUp({
        email,
        password
    })

    if (error) {
        console.error(error.message)
        return
    }

    // Se não existir sessão, o usuário
    // pode precisar confirmar o email primeiro.
    if (!data.session) {
        console.log('Verifique seu email!')
        return
    }

    const { error: profileError } = await supabase
        .from('profiles')
        .insert({
            id: data.user.id,
            nome: nome
        })

    if (profileError) {
        console.error(profileError.message)
        return
    }

    console.log('Cadastro completo!')
}