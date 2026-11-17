//Ao adicionar esse js em um página HTML, ele renderiza o header automaticamente

//Constantes do header
const TITLE = "LILY AI"
const LOGO_PATH = "./src/assets/images/favicon.svg";
const MENU_PATH = "./src/assets/icons/icon-menu.svg";
const LOGO_CONTAINER_HREF = "./index.html";

const header = document.createElement('header');
header.innerHTML = 
`
<div class="header-wrapper">
    <a class="logo-container" href="${LOGO_CONTAINER_HREF}">
        <img src="${LOGO_PATH}" alt="Lily">
        <h1>${TITLE}</h1>
    </a>

    <img src="${MENU_PATH}" alt="Menu" class="menu" id="menu_btn">
</div>
`;
document.getElementsByTagName('body')[0].prepend(header);