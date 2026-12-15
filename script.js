// Shuffle the complete interests list on every full page load.
const wordRows=[...document.querySelectorAll(".word-stream-row")];
if(wordRows.length){
  const wordItems=wordRows.flatMap(row=>{
    const source=row.querySelector(".word-stream-group");
    return source?[...source.children].map(item=>item.outerHTML):[];
  });
  for(let i=wordItems.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [wordItems[i],wordItems[j]]=[wordItems[j],wordItems[i]];
  }
  const itemsPerRow=Math.ceil(wordItems.length/wordRows.length);
  wordRows.forEach((row,index)=>{
    const groupItems=wordItems.slice(index*itemsPerRow,(index+1)*itemsPerRow);
    row.querySelectorAll(".word-stream-group").forEach(group=>{
      group.innerHTML=groupItems.join("");
    });
  });
}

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