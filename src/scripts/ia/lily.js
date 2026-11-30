import { getResponseFromGroq } from './groq-api';
import bot_icon from '../../assets/images/favicon.svg';
import user_icon from '../../assets/icons/icon-user.svg';
import trash_icon from '../../assets/icons/icon-trash.svg';
import { requireSession, logout } from '../database/auth/guard.js';
import {
    getGroqKey,
    createConversation,
    listConversations,
    getMessages,
    saveMessage,
    deleteConversation
} from '../database/crud.js';

//API Configs
const MODEL = "openai/gpt-oss-120b";
let GROQ_API_KEY = null;            // vem do banco (chave cadastrada pelo usuário)

//Elements
const prompt_input = document.getElementById("prompt_input");
const send_prompt_btn = document.getElementById("send_prompt_btn");
const bot_chat_container = document.getElementById("bot_chat_container");
const conversations_list = document.querySelector(".conversations");
const new_conversation_btn = document.getElementById("new_conversation_btn");
const logout_btn = document.querySelector(".logout-container");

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

//Memory (o que é enviado para a IA a cada pergunta)
const messages_memory = [];
messages_memory.push(personality);

function add_message_on_memory(message){
    messages_memory.push(message);
}

function reset_memory(){
    messages_memory.length = 0;
    messages_memory.push(personality);
}

//Estado da conversa aberta (null = ainda não existe no banco)
let current_conversation_id = null;
let is_busy = false;

//Init
init();

async function init(){
    const session = await requireSession();
    if (!session) return;                       // redirecionado para o login

    try {
        GROQ_API_KEY = await getGroqKey();
    } catch (error) {
        console.error("Erro ao buscar a chave Groq:", error);
    }

    await render_conversations();
}

//Send message logic
async function send_message(){
    if (is_busy) return;

    const prompt = prompt_input.value.trim();
    if (!prompt) return;
    prompt_input.value = "";

    append_message(prompt, "user");

    if (!GROQ_API_KEY) {
        append_message("Sem GROQ API KEY :(", "bot");
        return;
    }

    set_busy(true);

    try {
        // 1. Primeira mensagem: cria a conversa no banco (título = início da pergunta)
        if (!current_conversation_id) {
            const conversation = await createConversation(prompt.slice(0, 40));
            current_conversation_id = conversation.id;
            await render_conversations();
        }

        // 2. Salva a pergunta
        add_message_on_memory({role: "user", content: prompt});
        await saveMessage(current_conversation_id, "user", prompt);

        // 3. Pergunta para a IA e salva a resposta
        const response = await getResponseFromGroq(messages_memory, MODEL, GROQ_API_KEY);
        add_message_on_memory({role: "assistant", content: response});
        await saveMessage(current_conversation_id, "assistant", response);

        append_message(response, "bot");
    } catch (error) {
        console.error("Erro ao consultar o Lily:", error);

        // não deixa uma pergunta sem resposta na memória enviada para a IA
        if (messages_memory[messages_memory.length - 1]?.role === "user") {
            messages_memory.pop();
        }
        append_message("Parece que algo deu errado :(", "bot");
    } finally {
        set_busy(false);
        prompt_input.focus();
    }
}

function set_busy(value){
    is_busy = value;
    send_prompt_btn.style.pointerEvents = value ? "none" : "";
    prompt_input.disabled = value;
}

//Conversations
async function render_conversations(){
    try {
        const conversations = await listConversations();
        conversations_list.innerHTML = "";

        for (const conversation of conversations) {
            const item = document.createElement("div");
            item.classList.add("conversation");

            const title = document.createElement("p");
            title.textContent = conversation.title;     // textContent: nunca interpreta HTML

            const trash = document.createElement("img");
            trash.src = trash_icon;
            trash.alt = "Delete conversation";

            item.addEventListener("click", () => open_conversation(conversation.id));

            trash.addEventListener("click", async (e) => {
                e.stopPropagation();                    // não abre a conversa ao apagar
                try {
                    await deleteConversation(conversation.id);
                    if (conversation.id === current_conversation_id) new_conversation();
                    await render_conversations();
                } catch (error) {
                    console.error("Erro ao apagar conversa:", error);
                }
            });

            item.append(title, trash);
            conversations_list.appendChild(item);
        }
    } catch (error) {
        console.error("Erro ao listar conversas:", error);
    }
}

async function open_conversation(id){
    if (is_busy) return;
    set_busy(true);

    try {
        const saved_messages = await getMessages(id);

        current_conversation_id = id;
        reset_memory();
        bot_chat_container.innerHTML = "";

        for (const message of saved_messages) {
            add_message_on_memory({role: message.role, content: message.content});
            // no banco é "assistant"; no CSS a classe é "bot"
            append_message(message.content, message.role === "assistant" ? "bot" : "user");
        }

        close_aside();
    } catch (error) {
        console.error("Erro ao abrir conversa:", error);
    } finally {
        set_busy(false);
    }
}

function new_conversation(){
    current_conversation_id = null;
    reset_memory();
    bot_chat_container.innerHTML = "";
}

function close_aside(){
    document.getElementById("aside")?.classList.add("closed");
    document.getElementsByTagName("main")[0]?.classList.remove("aside-opened");
}

//Messages on screen
function escape_html(text){
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// A Lily pode usar apenas <br>, <b> e </b>. Todo o resto vira texto puro.
function format_bot_message(text){
    return escape_html(text)
        .replace(/&lt;br\s*\/?&gt;/gi, "<br>")
        .replace(/&lt;b&gt;/gi, "<b>")
        .replace(/&lt;\/b&gt;/gi, "</b>")
        .replace(/\n/g, "<br>");
}

function append_message(message, role){
    const message_div = document.createElement("div");
    message_div.classList.add("message", role);

    const img = document.createElement("img");
    img.alt = role;
    img.src = role === "bot" ? bot_icon : user_icon;

    const p = document.createElement("p");
    if (role === "bot") p.innerHTML = format_bot_message(message);
    else p.textContent = message;

    if (role === "bot"){
        message_div.append(img, p);
    }
    else{
        message_div.append(p, img);
    }
    bot_chat_container.appendChild(message_div);
    void message_div.offsetHeight;
    message_div.classList.add("on");
    scroll_to_bottom();
}

function scroll_to_bottom(){
    bot_chat_container.scrollTop = bot_chat_container.scrollHeight;
}

//Events
send_prompt_btn?.addEventListener("click", send_message);

prompt_input?.addEventListener("keydown", (e) =>{
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send_message();
    }
});

new_conversation_btn?.addEventListener("click", () => {
    if (is_busy) return;
    new_conversation();
    close_aside();
});

logout_btn?.addEventListener("click", logout);
