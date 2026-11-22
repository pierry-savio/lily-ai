import { getResponseFromGroq } from './groq-api';

//API Configs
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const MODEL = "openai/gpt-oss-120b";

//Elements
const prompt_input = document.getElementById("prompt_input");
const send_prompt_btn = document.getElementById("send_prompt_btn");
const bot_chat_container = document.getElementById("bot_chat_container");

//Personality
const personality = 
{
    role: "system", 
    content: 
        "Você se chama Lily e fala português Brasil. " +
        "Nunca formate suas respostas em markdown. Nunca faça HTML. Use apenas <br> para quebrar linhas e <b> para negrito. " +
        "Você é um assistente com características de uma raposa. " +
        "Você foi criado por Pierry Savio, desenvolvedor de sistemas. " +
        "Você é engraçada, faz piadas e é bem brincalhona."
}

//Memory
const messages_memory = [];
messages_memory.push(personality);

function add_message_on_memory(message){
    messages_memory.push(message);
}

//Send message logic
async function send_message(){
    const prompt = prompt_input.value.trim();
    if (!prompt) return;
    prompt_input.value = "";

    append_user_message(prompt);

    if (!GROQ_API_KEY) {
        append_bot_message("Sem GROQ API KEY :(");
        return;
    }

    add_message_on_memory({role: "user", content: prompt});
    send_prompt_btn.style.pointerEvents = "none";
    prompt_input.disabled = true;

    try {
        const response = await getResponseFromGroq(messages_memory, MODEL, GROQ_API_KEY);
        add_message_on_memory({role: "assistant", content: response});
        append_bot_message(response);
    } catch (error) {
        console.error("Erro ao consultar o Lily:", error);
        append_bot_message("Parece que algo deu errado :(");
    } finally {
        send_prompt_btn.style.pointerEvents = "";
        prompt_input.disabled = false;
        prompt_input.focus();
    }
}

function append_bot_message(message) {
    const bot_message = document.createElement("div");
    bot_message.classList.add("message", "bot");
    bot_message.innerHTML = 
    `
        <img src="./src/assets/images/favicon.svg" alt="Bot">
        <p>${message}</p>
    `;
    bot_chat_container.appendChild(bot_message);

    void bot_message.offsetHeight;
    bot_message.classList.add("on");
}

function append_user_message(message) {
    const user_message = document.createElement("div");
    user_message.classList.add("message", "user");
    user_message.innerHTML = 
    `
        <p>${message}</p>
        <img src="./src/assets/icons/icon-user.svg" alt="User">
    `;
    bot_chat_container.appendChild(user_message);

    void user_message.offsetHeight;
    user_message.classList.add("on");
}

send_prompt_btn?.addEventListener("click", send_message);

prompt_input?.addEventListener("keydown", (e) =>{
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send_message();
    }
});
