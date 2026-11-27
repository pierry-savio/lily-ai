const aside = document.getElementById("aside");
const menu_btn = document.getElementById("menu_btn");
const close_aside_btn = document.getElementById("close_aside_btn");
const main = document.getElementsByTagName("main")[0];

menu_btn.addEventListener("click", () =>{
    aside.classList.toggle("closed");
    main.classList.toggle("aside-opened");
});
close_aside_btn.addEventListener("click", () =>{
    aside.classList.add("closed");
    main.classList.remove("aside-opened");
});
