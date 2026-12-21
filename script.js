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


// Navigate between separate Home and Projects documents with a seamless visual handoff.
(()=>{
  const body=document.body;
  const discover=document.getElementById("discoverButton");
  const wordStream=document.querySelector(".word-stream");
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy=false;

  if(!discover||!wordStream)return;

  const wait=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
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
    if(busy)return;
    busy=true;
    discover.blur();
    discover.disabled=true;
    clearReturnDelays();
    body.classList.add("is-leaving-home");
    const speedUp=rampWordStreams(12,1100);
    if(!reducedMotion){
      await wait(920);
      body.classList.add("is-stream-fading");
      await wait(800);
    }
    await speedUp;
    window.location.href="projects/";
  };

  discover.addEventListener("click",showProjects);

  // The early inline session check sets this class before Home content is painted.
  // Apply the original stagger schedule before revealing the Home elements.
  const returnDelays=[
    [wordStream,0],
    [document.querySelector(".hero-footnote"),80],
    [discover,260],
    [document.querySelector(".hero-text"),440],
    [document.querySelector(".hero-second-line"),620],
    [document.querySelector(".hero-first-line"),740],
    [document.querySelector(".hero-art"),740],
    [document.querySelector(".brand-home"),1160],
    [document.querySelector(".brand-back"),1160],
    [document.querySelector(".github-button"),1160]
  ];
  const clearReturnDelays=()=>{
    returnDelays.forEach(([element])=>{
      if(element)element.style.transitionDelay="";
    });
  };
  const finishReturnEntrance=()=>{
    if(discover){
      discover.style.transition="transform .82s cubic-bezier(.7,0,.2,1),opacity .72s ease,background .18s ease,border-color .18s ease,box-shadow .42s ease";
    }
    returnDelays.forEach(([element,delay])=>{
      if(element)element.style.transitionDelay=delay+"ms";
    });
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      body.classList.remove("is-returning-home");
      window.setTimeout(()=>{
        returnDelays.forEach(([element])=>{
          if(element)element.style.transitionDelay="";
        });
      },4500);
    }));
  };
  if(body.classList.contains("is-returning-home")){
    discover.disabled=false;
    finishReturnEntrance();
  }

  // A browser may restore Home from its back-forward cache instead of loading it again.
  // Recreate the same reverse entrance and restore the word-stream speed in that case.
  window.addEventListener("pageshow",event=>{
    if(!event.persisted)return;
    try{sessionStorage.removeItem("zakat-return-home")}catch{}
    body.classList.remove("is-leaving-home","is-stream-fading");
    body.classList.add("is-returning-home");
    busy=false;
    discover.disabled=false;
    rampWordStreams(1,900);
    finishReturnEntrance();
  });
})();
