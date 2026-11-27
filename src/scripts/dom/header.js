//Ao adicionar esse js em um página HTML, ele renderiza o header automaticamente
//Os assets são importados para o Vite incluir (e renomear) os arquivos no build
import logo from '../../assets/images/favicon.svg';
import menu from '../../assets/icons/icon-menu.svg';

//Constantes do header
const TITLE = "LILY AI"
const LOGO_PATH = logo;
const MENU_PATH = menu;
const LOGO_CONTAINER_HREF = "./index.html";

const header = document.createElement('header');
header.innerHTML = 
`
<a class="logo-container" href="${LOGO_CONTAINER_HREF}">
    <img src="${LOGO_PATH}" alt="Lily">
    <h1>${TITLE}</h1>
</a>

<img src="${MENU_PATH}" alt="Menu" class="menu" id="menu_btn">
`;
document.getElementsByTagName('main')[0].prepend(header);
