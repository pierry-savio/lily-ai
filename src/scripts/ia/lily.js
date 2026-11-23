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
        "Você é a raposa mais inteligente da internet. " +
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

    append_message(prompt, "user");

    if (!GROQ_API_KEY) {
        append_message("Sem GROQ API KEY :(", "bot");
        return;
    }

    add_message_on_memory({role: "user", content: prompt});
    send_prompt_btn.style.pointerEvents = "none";
    prompt_input.disabled = true;

    try {
        const response = await getResponseFromGroq(messages_memory, MODEL, GROQ_API_KEY);
        add_message_on_memory({role: "assistant", content: response});
        append_message(response, "bot");
    } catch (error) {
        console.error("Erro ao consultar o Lily:", error);
        append_message("Parece que algo deu errado :(", "bot");
    } finally {
        send_prompt_btn.style.pointerEvents = "";
        prompt_input.disabled = false;
        prompt_input.focus();
    }
}

function append_message(message, role){
    const message_div = document.createElement("div");
    message_div.classList.add("message", role);

    if (role === "bot"){
        message_div.innerHTML = 
        `
            <img src="./src/assets/images/favicon.svg" alt="${role}">
            <p>${message}</p>
        `;
    }
    else{
        message_div.innerHTML = 
        `
            <img src="./src/assets/icons/icon-user.svg" alt="${role}">
            <p>${message}</p>
        `;
    }
    bot_chat_container.appendChild(message_div);
    void message_div.offsetHeight;
    message_div.classList.add("on");
    scroll_to_bottom();
}

function scroll_to_bottom(){
    bot_chat_container.scrollTop = bot_chat_container.scrollHeight;
}

send_prompt_btn?.addEventListener("click", send_message);

prompt_input?.addEventListener("keydown", (e) =>{
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send_message();
    }
});
