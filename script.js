const themeToggle=document.getElementById("themeToggle");
const menuToggle=document.getElementById("menuToggle");
const nav=document.querySelector(".main-nav");
const savedTheme=localStorage.getItem("zlu-theme");
if(savedTheme==="dark")document.body.classList.add("dark");
themeToggle?.addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("zlu-theme",document.body.classList.contains("dark")?"dark":"light");
});
menuToggle?.addEventListener("click",()=>{
  const open=nav.classList.toggle("show");
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.setAttribute("aria-label",open?"Close menu":"Open menu");
});
nav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>nav.classList.remove("show")));
const sections=[...document.querySelectorAll("main section[id]")];
const navLinks=[...document.querySelectorAll(".nav-link")];
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));
      }
    });
  },{rootMargin:"-35% 0px -55% 0px"});
  sections.forEach(section=>observer.observe(section));
}