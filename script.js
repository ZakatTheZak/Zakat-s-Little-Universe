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
  const updateWordStreamDistances=()=>{
    wordRows.forEach(row=>{
      const track=row.querySelector(".word-stream-track");
      const group=track?.querySelector(".word-stream-group");
      if(!track||!group)return;
      const distance=group.getBoundingClientRect().width;
      if(distance>0){
        track.style.setProperty("--word-stream-distance",distance+"px");
        track.classList.add("is-ready");
      }
    });
  };
  const startWordStreams=()=>{
    updateWordStreamDistances();
    window.addEventListener("resize",updateWordStreamDistances,{passive:true});
  };
  if(document.fonts?.ready){
    document.fonts.ready.then(startWordStreams);
  }else{
    startWordStreams();
  }
}

// Activity icons are sequenced entirely by CSS; no JavaScript timer or animation event is required.

// Rotate the highlighted word; let the following word track its measured width.
const rotatingWord=document.getElementById("rotatingWord");
const rotatingWindow=rotatingWord?.parentElement;
const projectsWord=rotatingWindow?.nextElementSibling;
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
        const previousWidth=rotatingWindow.offsetWidth;
        rotatingIndex=(rotatingIndex+1)%rotatingWords.length;
        rotatingWord.textContent=rotatingWords[rotatingIndex];
        const nextWidth=rotatingWord.scrollWidth;
        rotatingWindow.style.width=nextWidth+"px";
        if(projectsWord){
          projectsWord.style.transition="none";
          projectsWord.style.transform="translateX("+(previousWidth-nextWidth)+"px)";
        }
        rotatingWord.classList.remove("is-leaving");
        rotatingWord.classList.add("is-entering");
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          rotatingWord.classList.remove("is-entering");
          if(projectsWord){
            projectsWord.style.transition="";
            projectsWord.style.transform="";
          }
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


// Switch between the homepage and the reserved Projects view without reloading.
(()=>{
  const body=document.body;
  const discover=document.getElementById("discoverButton");
  const brand=document.getElementById("brandControl");
  const brandHome=brand?.querySelector(".brand-home");
  const brandBack=brand?.querySelector(".brand-back");
  const github=document.querySelector(".github-button");
  const home=document.getElementById("home");
  const wordStream=document.querySelector(".word-stream");
  const projects=document.getElementById("projectsPage");
  const firstLine=document.querySelector(".hero-first-line");
  const secondLine=document.querySelector(".hero-second-line");
  const heroText=document.querySelector(".hero-text");
  const terminal=document.querySelector(".hero-footnote");
  const heroArt=document.querySelector(".hero-art");
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy=false;

  if(!discover||!brand||!home||!wordStream||!projects)return;

  const wait=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
  const setInactive=(element,inactive)=>{
    if(!element)return;
    element.inert=inactive;
    element.setAttribute("aria-hidden",String(inactive));
  };
  const rampWordStreams=(targetRate,duration)=>{
    if(reducedMotion)return Promise.resolve();
    const animations=[...wordStream.querySelectorAll(".word-stream-track")]
      .flatMap(track=>track.getAnimations())
      .filter(animation=>animation.effect?.target);
    if(!animations.length)return Promise.resolve();
    const initialRates=animations.map(animation=>animation.playbackRate||1);
    return new Promise(resolve=>{
      const started=performance.now();
      const step=now=>{
        const progress=Math.min(1,(now-started)/duration);
        const eased=progress*progress*(3-2*progress);
        animations.forEach((animation,index)=>{
          const rate=initialRates[index]+(targetRate-initialRates[index])*eased;
          if(typeof animation.updatePlaybackRate==="function")animation.updatePlaybackRate(rate);
          else animation.playbackRate=rate;
        });
        if(progress<1)requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  };

  const showProjects=async()=>{
    if(busy||body.classList.contains("projects-active"))return;
    busy=true;
    discover.blur();
    discover.disabled=true;
    body.classList.add("is-leaving-home");
    const speedUp=rampWordStreams(12,1100);
    if(!reducedMotion){
      await wait(920);
      body.classList.add("is-stream-fading");
      await wait(800);
    }
    await speedUp;
    setInactive(home,true);
    setInactive(wordStream,true);
    setInactive(projects,false);
    brandHome?.setAttribute("aria-hidden","true");
    brandBack?.setAttribute("aria-hidden","false");
    body.classList.remove("is-leaving-home","is-stream-fading");
    body.classList.add("projects-active");
    busy=false;
  };

  const returnHome=async()=>{
    if(busy||!body.classList.contains("projects-active"))return;
    busy=true;
    const returnDelays=[
      [heroArt,0],[terminal,180],[discover,340],[heroText,480],
      [secondLine,640],[firstLine,800],[wordStream,980],
      [brandHome,1160],[brandBack,1160],[github,1160]
    ];
    returnDelays.forEach(([element,delay])=>{
      if(element)element.style.transitionDelay=delay+"ms";
    });
    body.classList.add("is-returning-home");
    setInactive(home,false);
    setInactive(wordStream,false);
    setInactive(projects,true);
    brandHome?.setAttribute("aria-hidden","false");
    brandBack?.setAttribute("aria-hidden","true");
    body.classList.remove("projects-active");
    const slowDown=rampWordStreams(1,900);
    if(!reducedMotion){
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      body.classList.remove("is-returning-home");
      await wait(2100);
    }else{
      body.classList.remove("is-returning-home");
    }
    await slowDown;
    returnDelays.forEach(([element])=>{
      if(element)element.style.transitionDelay="";
    });
    body.classList.remove("is-leaving-home","is-stream-fading");
    discover.disabled=false;
    busy=false;
  };

  discover.addEventListener("click",showProjects);
  brand.addEventListener("click",event=>{
    if(body.classList.contains("projects-active")){
      event.preventDefault();
      returnHome();
    }
  });
})();
