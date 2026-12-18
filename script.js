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

// Cycle through the user's own activity icon assets in the upper hero shape.
const activityIcons=[
  "icons/code.png",
  "icons/controller.png",
  "icons/image.png",
  "icons/joystick.png",
  "icons/terminal.png",
  "icons/text.png"
];
const activityImages=[...document.querySelectorAll(".activity-icon")];
if(activityImages.length){
  let activityIndex=0;
  const changeActivityIcon=()=>{
    activityIndex=(activityIndex+1)%activityIcons.length;
    activityImages.forEach(icon=>{
      icon.src=activityIcons[activityIndex];
    });
  };
  // Change the image only after the CSS animation has completed its exit.
  activityImages[0].addEventListener("animationiteration",changeActivityIcon);
}


// Rotate the highlighted word; let the following word track its measured width.
const rotatingWord=document.getElementById("rotatingWord");
const rotatingWindow=rotatingWord?.parentElement;
if(rotatingWord&&rotatingWindow){
  const rotatingWords=["good","great","bold","cool","big","fresh"];
  let rotatingIndex=0;
  const setWordWidth=()=>{
    rotatingWindow.style.width=rotatingWord.scrollWidth+"px";
  };
  setWordWidth();
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    const rotateHeroWord=()=>{
      rotatingWord.classList.add("is-leaving");
      window.setTimeout(()=>{
        rotatingIndex=(rotatingIndex+1)%rotatingWords.length;
        rotatingWord.textContent=rotatingWords[rotatingIndex];
        setWordWidth();
        rotatingWord.classList.remove("is-leaving");
        rotatingWord.classList.add("is-entering");
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          rotatingWord.classList.remove("is-entering");
        }));
      },650);
    };
    const scheduleHeroWord=()=>{
      window.setTimeout(()=>{
        rotateHeroWord();
        scheduleHeroWord();
      },2650);
    };
    scheduleHeroWord();
  }
}

// Type and erase short welcome messages in the hero terminal line.
const terminalOutput=document.getElementById("terminalOutput");
if(terminalOutput){
  const terminalMessages=[
    "have a nice day",
    "welcome back",
    "enjoy your stay",
    "stay curious",
    "make something cool"
  ];
  const wait=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reducedMotion){
    terminalOutput.textContent=terminalMessages[0];
  }else{
    const typeTerminalMessages=async()=>{
      await wait(2000);
      let messageIndex=0;
      while(true){
        const message=terminalMessages[messageIndex];
        for(let i=1;i<=message.length;i++){
          terminalOutput.textContent=message.slice(0,i);
          await wait(92);
        }
        await wait(5000);
        if(message.length){
          terminalOutput.textContent=message.slice(0,-1);
          await wait(500);
          for(let i=message.length-2;i>=0;i--){
            terminalOutput.textContent=message.slice(0,i);
            await wait(48);
          }
        }
        await wait(700);
        messageIndex=(messageIndex+1)%terminalMessages.length;
      }
    };
    typeTerminalMessages();
  }
}
