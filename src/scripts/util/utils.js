// Mostra uma mensagem de feedback (erro/sucesso) dentro de um elemento <p class="form-message">
export function show_message(element, text, type = "error") {
    if (!element) return;
    element.textContent = text;
    element.classList.remove("error", "success");
    element.classList.add(type);
}

// Traduz os erros mais comuns do Supabase Auth para o usuário final
export function translate_auth_error(error) {
    const msg = (error?.message || "").toLowerCase();

    if (msg.includes("invalid login credentials")) return "Email ou senha incorretos.";
    if (msg.includes("user already registered")) return "Esse email já está cadastrado.";
    if (msg.includes("password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
    if (msg.includes("invalid email") || msg.includes("unable to validate email")) return "Email inválido.";
    if (msg.includes("email not confirmed")) return "Confirme seu email antes de entrar.";
    if (msg.includes("rate limit")) return "Muitas tentativas. Aguarde um pouco e tente de novo.";

    return "Algo deu errado. Tente novamente.";
}
