// Shuffle interests on every full page load; team names stay in the first three rows.
const wordRows=[...document.querySelectorAll(".word-stream-row")];
if(wordRows.length){
  const wordItems=wordRows.flatMap(row=>{
    const source=row.querySelector(".word-stream-group");
    return source?[...source.children].map(item=>item.outerHTML):[];
  });
  const crewItems=wordItems.filter(item=>item.includes('class="crew-name"'));
  const regularItems=wordItems.filter(item=>!item.includes('class="crew-name"'));
  const shuffle=items=>{
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  };
  shuffle(crewItems);
  shuffle(regularItems);
  const firstRows=Math.min(3,wordRows.length);
  const firstRowsCapacity=Math.ceil(wordItems.length/wordRows.length)*firstRows;
  const firstRowsRegularCount=firstRowsCapacity-crewItems.length;
  const arrangedItems=[
    ...shuffle([...crewItems,...regularItems.slice(0,firstRowsRegularCount)]),
    ...regularItems.slice(firstRowsRegularCount)
  ];
  const itemsPerRow=Math.ceil(wordItems.length/wordRows.length);
  wordRows.forEach((row,index)=>{
    const groupItems=arrangedItems.slice(index*itemsPerRow,(index+1)*itemsPerRow);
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

// Cycle the creative activity symbol in both rotating hero shapes.
const activityIcons=[
  "m23 20-13 12 13 12M41 20l13 12-13 12M37 13 27 51",
  "M15 25h34a7 7 0 0 1 6.7 9l-3 11a6 6 0 0 1-9.5 3.2L36 41H28l-7.2 7.2a6 6 0 0 1-9.5-3.2l-3-11A7 7 0 0 1 15 25ZM19 32v9m-4.5-4.5h9M43 34h.1M48 39h.1",
  "M12 15h40v34H12zM12 23h40M20 19h.1M26 19h.1M21 31l-5 4 5 4m10-8 5 4-5 4m10-1 4-7",
  "M14 18h36v28H14zM21 25h6v6h-6zM37 25h6v6h-6zM21 35h6v6h-6zM37 35h6v6h-6z"
];
const activityNodes=[...document.querySelectorAll(".activity-icon path")];
if(activityNodes.length){
  let activityIndex=0;
  window.setInterval(()=>{
    activityIndex=(activityIndex+1)%activityIcons.length;
    activityNodes.forEach(path=>{
      const icon=path.closest(".activity-icon");
      icon.classList.remove("is-changing");
      path.setAttribute("d",activityIcons[activityIndex]);
      void icon.getBoundingClientRect();
      icon.classList.add("is-changing");
    });
  },2600);
}
