// ?no-inline faz o Vite gerar um arquivo real no build (em vez de embutir no JS)
import bg_image from '../../assets/images/bg.svg?no-inline';

const body = document.getElementsByTagName("body")[0];
const bg = document.createElement("div");
bg.style.backgroundImage = `url("${bg_image}")`;
bg.style.backgroundSize = "cover";
bg.style.backgroundRepeat = "repeat";
bg.style.position = "fixed";
bg.style.left = "0";
bg.style.top = "0";
bg.style.zIndex = "-1";
bg.style.width = "100dvw";
bg.style.height = "100dvh";
body.appendChild(bg);
