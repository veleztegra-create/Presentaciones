(()=> {
  const links=[...document.querySelectorAll('.topbar nav a')];
  const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const setActive=()=>{let current=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<150)current=section;}links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+current.id));};
  window.addEventListener('scroll',setActive,{passive:true});setActive();

  const stage=document.getElementById('numberArtStage');
  const loading=document.getElementById('numberArtLoading');
  const scaleButton=document.getElementById('scaleButton');
  const offsetButton=document.getElementById('offsetButton');
  const resetButton=document.getElementById('resetArtButton');
  const scaleState=document.getElementById('scaleState');
  const offsetState=document.getElementById('offsetState');
  const scaleAction=scaleButton.querySelector('span');
  const scaleHint=scaleButton.querySelector('small');
  const offsetAction=offsetButton.querySelector('span');
  const offsetHint=offsetButton.querySelector('small');
  let scaled=false, expanded=false, artwork=null;
  let numberBadges=[];

  const makeBadge=(x,label)=>{
    const ns='http://www.w3.org/2000/svg';
    const text=document.createElementNS(ns,'text');
    text.setAttribute('x',String(x));
    text.setAttribute('y','430');
    text.setAttribute('class','number-status-label');
    text.setAttribute('text-anchor',x<0?'start':'end');
    text.setAttribute('font-family','Arial, sans-serif');
    text.setAttribute('font-size','60');
    text.setAttribute('font-weight','700');
    text.setAttribute('letter-spacing','1');
    text.setAttribute('fill','#737d86');
    text.textContent=label;
    return text;
  };

  const createNumberBadges=()=>{
    const ns='http://www.w3.org/2000/svg';
    numberBadges=[];
    [{x:-170},{x:1200}].forEach(({x})=>{
      const group=document.createElementNS(ns,'g');
      group.setAttribute('class','number-status-group');
      const scale=makeBadge(x,'101%');
      const offset=makeBadge(x,'+4 mm');
      offset.setAttribute('y','505');
      group.append(scale,offset);
      artwork.append(group);
      numberBadges.push({scale,offset});
    });
  };

  const renderBadges=()=>{
    numberBadges.forEach(badges=>{
      badges.scale.style.display=scaled?'':'none';
      badges.offset.style.display=expanded?'':'none';
    });
  };

  const renderState=()=>{
    if(!artwork)return;
    artwork.classList.toggle('is-scaled',scaled);
    artwork.classList.toggle('offset-active',expanded);
    renderBadges();
    artwork.querySelectorAll('path.st1, polygon.st1').forEach(shape=>{
      // Only the dark outer silhouette (.st1) receives the 4 mm outward expansion.
      // The gray inner shapes (.st0), decorative dots and all other details remain untouched.
      if(expanded){
        shape.style.stroke='#2e3443';
        shape.style.strokeWidth='8mm';
        shape.style.strokeLinejoin='round';
        shape.style.strokeLinecap='round';
      }else{
        shape.style.removeProperty('stroke');
        shape.style.removeProperty('stroke-width');
        shape.style.removeProperty('stroke-linejoin');
        shape.style.removeProperty('stroke-linecap');
      }
    });
    scaleButton.setAttribute('aria-pressed',String(scaled));
    offsetButton.setAttribute('aria-pressed',String(expanded));
    scaleAction.textContent=scaled?'QUITAR 101%':'APLICAR 101%';
    scaleHint.textContent=scaled?'VOLVER A 100%':'SCALE ART';
    offsetAction.textContent=expanded?'QUITAR +4 mm':'APLICAR +4 mm';
    offsetHint.textContent=expanded?'VOLVER A 0 mm':'SIDE EXPANSION';
    scaleState.textContent='SCALE · '+(scaled?'101%':'100%');
    offsetState.textContent='OFFSET · '+(expanded?'+4 mm / SIDE':'0 mm');
  };
  fetch('archivos/back-twill/NUMERO.svg')
    .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.text();})
    .then(source=>{
      const parsed=new DOMParser().parseFromString(source,'image/svg+xml');
      const svg=parsed.documentElement;
      if(svg.localName!=='svg'||parsed.querySelector('parsererror'))throw new Error('SVG inválido');
      svg.removeAttribute('width');svg.removeAttribute('height');
      svg.setAttribute('preserveAspectRatio','xMidYMid meet');
      // Reserve side gutters for large status labels, aligned beside the two digits.
      svg.setAttribute('viewBox','-190 0 1406 860.76');
      artwork=document.importNode(svg,true);
      createNumberBadges();
      stage.replaceChildren(artwork);
      renderState();
    })
    .catch(error=>{
      loading.textContent='NO SE PUDO CARGAR EL SVG · '+error.message;
      loading.style.color='#a94a35';
    });
  scaleButton.addEventListener('click',()=>{scaled=!scaled;renderState();});
  offsetButton.addEventListener('click',()=>{expanded=!expanded;renderState();});
  resetButton.addEventListener('click',()=>{scaled=false;expanded=false;renderState();});
})();

// Screen-print sequence: each pass accumulates without changing the source SVG geometry.
(()=>{
  const stage=document.getElementById('printArtStage');
  if(!stage)return;
  const layers=[...stage.querySelectorAll('[data-screen-layer]')];
  const count=document.getElementById('printStepCount');
  const title=document.getElementById('printStepTitle');
  const description=document.getElementById('printStepDescription');
  const chip=document.getElementById('printColorChip');
  const colorName=document.getElementById('printColorName');
  const note=document.getElementById('printWhiteBaseNote');
  const meshDetails=document.getElementById('printMeshDetails');
  const previous=document.getElementById('printPrev');
  const play=document.getElementById('printPlay');
  const next=document.getElementById('printNext');
  const reset=document.getElementById('printReset');
  const progress=[...document.querySelectorAll('#printProgress span')];
  const finish=document.getElementById('printFinishLabel');
  const loading=document.getElementById('printArtLoading');
  const steps=[
    {title:'Blocker A · Pass 1 of 3',description:'BLOCKER CHT · primera pasada de la estación A.',color:'#858e94',name:'BLOCKER CHT',note:'Estación A · pasada 1 de 3.',mesh:'110/64',station:'A',pass:1,total:3,layerIndex:0,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'Blocker A · Pass 2 of 3',description:'BLOCKER CHT · segunda pasada de la estación A.',color:'#858e94',name:'BLOCKER CHT',note:'Estación A · pasada 2 de 3.',mesh:'122/48',station:'A',pass:2,total:3,layerIndex:0,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'Blocker A · Pass 3 of 3',description:'BLOCKER CHT · tercera pasada de la estación A.',color:'#858e94',name:'BLOCKER CHT',note:'Estación A · pasada 3 de 3.',mesh:'157/48',station:'A',pass:3,total:3,layerIndex:0,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'White Base B · Pass 1 of 1',description:'AQUAFLEX MAGNA V2 WHITE · pasada única de la estación B.',color:'#ffffff',name:'AQUAFLEX MAGNA V2 WHITE',note:'Estación B · base blanca exclusiva para los puntos de Field Silver 07R.',mesh:'198/48',station:'B',pass:1,total:1,layerIndex:1,recipe:'Tinta blanca; sin mezcla adicional indicada en la secuencia.'},
    {title:'Positive 1 · Field Silver 07R · Pass 1 of 2',description:'FIELD SILVER 07R · primera pasada del positivo 1.',color:'#b1b9bd',name:'FIELD SILVER 07R',note:'WITH WHITE BASE · La base blanca aplica únicamente a los puntitos de este positivo.',mesh:'157/48',station:'1',pass:1,total:2,layerIndex:2,recipe:'3% CL500 + 5% ECOFLIX'},
    {title:'Positive 1 · Field Silver 07R · Pass 2 of 2',description:'FIELD SILVER 07R · segunda pasada del positivo 1.',color:'#b1b9bd',name:'FIELD SILVER 07R',note:'WITH WHITE BASE · La base blanca aplica únicamente a los puntitos de este positivo.',mesh:'122/48',station:'1',pass:2,total:2,layerIndex:2,recipe:'3% CL500 + 5% ECOFLIX'},
    {title:'Positive 2 · PMS 877 C · Pass 1 of 2',description:'PMS 877 C · primera pasada del positivo 2.',color:'#8d9090',name:'PMS 877 C',note:'NO WHITE BASE · PMS 877 C se imprime directamente.',mesh:'198/48',station:'2',pass:1,total:2,layerIndex:3,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'Positive 2 · PMS 877 C · Pass 2 of 2',description:'PMS 877 C · segunda pasada del positivo 2.',color:'#8d9090',name:'PMS 877 C',note:'NO WHITE BASE · PMS 877 C se imprime directamente.',mesh:'157/48',station:'2',pass:2,total:2,layerIndex:3,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'Positive 3 · College Navy 41S · Pass 1 of 2',description:'COLLEGE NAVY 41S · primera pasada del positivo 3.',color:'#2e3443',name:'COLLEGE NAVY 41S',note:'NO WHITE BASE · College Navy completa la separación.',mesh:'198/48',station:'3',pass:1,total:2,layerIndex:4,recipe:'10% MAT TOP COAT + 1.5% ANTITAC'},
    {title:'Positive 3 · College Navy 41S · Pass 2 of 2',description:'COLLEGE NAVY 41S · segunda pasada del positivo 3.',color:'#2e3443',name:'COLLEGE NAVY 41S',note:'NO WHITE BASE · ALL SCREENS / FINISHED ARTWORK.',mesh:'157/48',station:'3',pass:2,total:2,layerIndex:4,recipe:'10% MAT TOP COAT + 1.5% ANTITAC'}
  ];
  let current=0;
  let playTimer=null;
  let wipeAnimation=null;
  let squeegeeAnimation=null;
  let wipeOverlay=null;
  let wipeSqueegee=null;
  let wipeTargetLayer=null;
  let wipeTargetOpacity=null;
  let lastRenderedIndex=-1;
  // Pass 0 means no ink has been laid down yet; keep it at true zero.
  // Avoid `|| .42` here because it turns the zero baseline into 42%,
  // preventing the first Field Silver / Metallic / College Navy wipe.
  const opacityForPass=pass=>pass<=0?0:[0,.42,.56,.68][Math.min(pass,3)];
  const stopWipe=(complete=true)=>{
    if(complete&&wipeTargetLayer&&wipeTargetOpacity!==null){
      wipeTargetLayer.style.opacity=String(wipeTargetOpacity);
    }
    if(wipeAnimation){wipeAnimation.cancel();wipeAnimation=null;}
    if(squeegeeAnimation){squeegeeAnimation.cancel();squeegeeAnimation=null;}
    if(wipeOverlay){wipeOverlay.remove();wipeOverlay=null;}
    if(wipeSqueegee){wipeSqueegee.remove();wipeSqueegee=null;}
    wipeTargetLayer=null;
    wipeTargetOpacity=null;
  };
  const playWipe=(layer,step,fromOpacity,toOpacity)=>{
    stopWipe(false);
    wipeTargetLayer=layer;
    wipeTargetOpacity=toOpacity;
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced||toOpacity<=fromOpacity){
      layer.style.opacity=String(toOpacity);
      wipeTargetLayer=null;wipeTargetOpacity=null;
      return;
    }
    layer.style.opacity=String(fromOpacity);
    const overlay=document.createElement('img');
    overlay.className='print-wipe-layer';
    overlay.src=layer.currentSrc||layer.src;
    overlay.alt='';
    overlay.setAttribute('aria-hidden','true');
    overlay.style.mixBlendMode=step.layerIndex===1?'normal':'multiply';
    overlay.style.opacity=String((toOpacity-fromOpacity)/(1-fromOpacity));
    const squeegee=document.createElement('div');
    squeegee.className='print-squeegee';
    squeegee.setAttribute('aria-hidden','true');
    const grip=document.createElement('span');
    grip.className='print-squeegee-grip';
    const blade=document.createElement('span');
    blade.className='print-squeegee-blade';
    squeegee.append(grip,blade);
    stage.append(overlay,squeegee);
    wipeOverlay=overlay;
    wipeSqueegee=squeegee;
    let started=false;
    const finish=()=>{
      if(wipeOverlay!==overlay)return;
      layer.style.opacity=String(toOpacity);
      overlay.remove();
      squeegee.remove();
      wipeOverlay=null;
      wipeSqueegee=null;
      wipeAnimation=null;
      squeegeeAnimation=null;
      wipeTargetLayer=null;
      wipeTargetOpacity=null;
    };
    const startAnimations=()=>{
      if(started||wipeOverlay!==overlay)return;
      started=true;
      if(typeof overlay.animate!=='function'||typeof squeegee.animate!=='function'){
        finish();
        return;
      }
      const timing={duration:1650,easing:'cubic-bezier(.22,.7,.2,1)',fill:'both'};
      wipeAnimation=overlay.animate(
        [{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],
        timing
      );
      squeegeeAnimation=squeegee.animate(
        [{transform:'translateY(-18px)'},{transform:'translateY('+String(stage.clientHeight+18)+'px)'}],
        timing
      );
      wipeAnimation.onfinish=finish;
      squeegeeAnimation.onfinish=finish;
      wipeAnimation.oncancel=()=>{};
      squeegeeAnimation.oncancel=()=>{};
    };
    // Wait until the new screen image is decoded so the squeegee and ink reveal
    // begin together, rather than letting the blade pass over a blank image.
    if(typeof overlay.decode==='function'){
      overlay.decode().then(startAnimations).catch(startAnimations);
    }else if(overlay.complete){
      startAnimations();
    }else{
      overlay.addEventListener('load',startAnimations,{once:true});
      overlay.addEventListener('error',startAnimations,{once:true});
    }
  };
  const render=()=>{
    const step=steps[current];
    const activeLayer=step.layerIndex;
    const shouldWipe=current>lastRenderedIndex;
    const completedPasses=steps.slice(0,current+1).filter(item=>item.layerIndex===activeLayer).length;
    const final=current===steps.length-1;
    layers.forEach((layer,index)=>{
      const visible=index<=activeLayer;
      layer.hidden=!visible;
      layer.classList.toggle('is-final',final&&visible);
      if(!visible){layer.style.opacity='';return;}
      // Keep earlier inks fully visible, but let the last active screen finish its own squeegee pass.
      if(final&&index<activeLayer){layer.style.opacity='1';return;}
      if(index<activeLayer){
        const passes=steps.slice(0,current+1).filter(item=>item.layerIndex===index).length;
        layer.style.opacity=index===1?'.72':String(opacityForPass(passes));
      }else{
        const fromOpacity=activeLayer===1?0:opacityForPass(Math.max(0,completedPasses-1));
        const toOpacity=final?1:(activeLayer===1?.72:opacityForPass(completedPasses));
        if(shouldWipe)playWipe(layer,step,fromOpacity,toOpacity);
        else layer.style.opacity=String(toOpacity);
      }
    });
    lastRenderedIndex=current;
    count.textContent=final?'ALL SCREENS / FINISHED':'PRINT PASS '+String(current+1).padStart(2,'0')+' / '+String(steps.length).padStart(2,'0');
    title.textContent=step.title;
    description.textContent=step.description;
    chip.style.background=step.color;
    colorName.textContent=step.name;
    note.textContent=step.note;
    if(meshDetails){
      meshDetails.replaceChildren();
      const heading=document.createElement('p');heading.className='mesh-heading';heading.textContent='STATION '+step.station+' · PASS '+step.pass+' OF '+step.total;
      const list=document.createElement('div');list.className='mesh-list';
      const tag=document.createElement('span');tag.className='mesh-tag';tag.textContent='MESH '+step.mesh;list.append(tag);
      const recipe=document.createElement('p');recipe.className='mesh-recipe';recipe.textContent='INK ADDITIVES · '+step.recipe;
      meshDetails.append(heading,list,recipe);
    }
    previous.disabled=current===0;
    next.disabled=final;
    next.textContent=current===steps.length-2?'SHOW FINISHED ARTWORK →':'NEXT PRINT PASS →';
    progress.forEach((item,index)=>item.classList.toggle('active',index<=current));
    finish.hidden=!final;
  };
  Promise.all(layers.map(layer=>new Promise(resolve=>{
    if(layer.complete&&layer.naturalWidth){resolve();return;}
    layer.addEventListener('load',resolve,{once:true});
    layer.addEventListener('error',resolve,{once:true});
  }))).then(()=>{if(loading)loading.remove();});
  const stopPlayback=()=>{
    if(playTimer!==null){
      window.clearInterval(playTimer);
      playTimer=null;
    }
    play.textContent='▶ PLAY';
    play.setAttribute('aria-pressed','false');
  };
  const advance=()=>{
    if(current<steps.length-1){current++;render();}
    if(current===steps.length-1)stopPlayback();
  };
  const startPlayback=()=>{
    if(playTimer!==null)return;
    if(current===steps.length-1){current=0;lastRenderedIndex=-1;render();}
    play.textContent='Ⅱ PAUSE';
    play.setAttribute('aria-pressed','true');
    playTimer=window.setInterval(advance,2600);
  };
  play.addEventListener('click',()=>{if(playTimer===null)startPlayback();else{stopPlayback();stopWipe(true);}});
  previous.addEventListener('click',()=>{stopPlayback();stopWipe(true);if(current>0){current--;lastRenderedIndex=current;render();}});
  next.addEventListener('click',()=>{stopPlayback();stopWipe(true);advance();});
  reset.addEventListener('click',()=>{stopPlayback();stopWipe(false);current=0;lastRenderedIndex=-1;render();});
  render();
})();


// Click-to-inspect sleeve artwork in a focused modal.
(()=>{
  const modal=document.getElementById('sleeveModal');
  const modalImage=document.getElementById('sleeveModalImage');
  const modalTitle=document.getElementById('sleeveModalTitle');
  const closeButton=document.getElementById('sleeveModalClose');
  const selectButtons=[...document.querySelectorAll('.sleeve-select')];
  if(!modal||!modalImage||!modalTitle||!closeButton||!selectButtons.length)return;
  const close=()=>{if(modal.open)modal.close();};
  selectButtons.forEach(button=>{
    button.addEventListener('click',()=>{
      const source=button.dataset.sleeveSrc;
      const title=button.dataset.sleeveTitle||'SLEEVE ARTWORK';
      if(!source)return;
      modalTitle.textContent=title;
      modalImage.src=source;
      modalImage.alt=title+' · enlarged artwork';
      if(typeof modal.showModal==='function')modal.showModal();
      else modal.setAttribute('open','');
    });
  });
  closeButton.addEventListener('click',close);
  modal.addEventListener('click',event=>{if(event.target===modal)close();});
})();

 
// Sleeve print sequence: nine consecutive passes, all registered to one fixed center pattern.
(()=>{
  const stage=document.getElementById('sleevePrintStage');
  if(!stage)return;
  const layers=[...stage.querySelectorAll('[data-sleeve-ink]')];
  const count=document.getElementById('sleevePrintCount');
  const title=document.getElementById('sleevePrintTitle');
  const description=document.getElementById('sleevePrintDescription');
  const chip=document.getElementById('sleevePrintChip');
  const ink=document.getElementById('sleevePrintInk');
  const details=document.getElementById('sleevePrintMeshDetails');
  const previous=document.getElementById('sleevePrintPrev');
  const play=document.getElementById('sleevePrintPlay');
  const next=document.getElementById('sleevePrintNext');
  const reset=document.getElementById('sleevePrintReset');
  const progress=[...document.querySelectorAll('#sleevePrintProgress span')];
  const finish=document.getElementById('sleevePrintFinish');
  const loading=document.getElementById('sleevePrintLoading');
  const steps=[
    {station:'A',name:'BARRIER BASE',title:'Barrier Base · Pass 1 of 2',mesh:'122/55',pass:1,total:2,color:'#858585',layer:0,opacity:.42},
    {station:'A',name:'BARRIER BASE',title:'Barrier Base · Pass 2 of 2',mesh:'157/48',pass:2,total:2,color:'#858585',layer:0,opacity:.56},
    {station:'B',name:'POLY WHITE',title:'Poly White · Pass 1 of 2',mesh:'198/48',pass:1,total:2,color:'#ffffff',layer:1,opacity:.48},
    {station:'B',name:'POLY WHITE',title:'Poly White · Pass 2 of 2',mesh:'157/48',pass:2,total:2,color:'#ffffff',layer:1,opacity:.62},
    {station:'1',name:'REF. POLY WHITE',title:'Ref. Poly White · Pass 1 of 1',mesh:'198/48',pass:1,total:1,color:'#dce4e9',layer:2,opacity:.42},
    {station:'4',name:'VALOUR BLUE 4EY',title:'Valour Blue 4EY · Pass 1 of 2',mesh:'198/48',pass:1,total:2,color:'#254d86',layer:3,opacity:.42},
    {station:'4',name:'VALOUR BLUE 4EY',title:'Valour Blue 4EY · Pass 2 of 2',mesh:'157/48',pass:2,total:2,color:'#254d86',layer:3,opacity:.56},
    {station:'Y',name:'INFINITY FX SE GEL CLEAR',title:'Infinity FX SE Gel Clear · Pass 1 of 2',mesh:'122/55',pass:1,total:2,color:'#70becd',layer:4,opacity:.34},
    {station:'Y',name:'INFINITY FX SE GEL CLEAR',title:'Infinity FX SE Gel Clear · Pass 2 of 2',mesh:'157/48',pass:2,total:2,color:'#70becd',layer:4,opacity:.46}
  ];
  let current=0, timer=null, wipeAnimation=null, bladeAnimation=null, activeLayer=null, activeBlade=null, activeReveal=null, activeTargetOpacity=null;
  const stopWipe=(complete=true)=>{
    if(complete&&activeLayer&&activeTargetOpacity!==null)activeLayer.style.opacity=String(activeTargetOpacity);
    if(wipeAnimation){wipeAnimation.cancel();wipeAnimation=null;}
    if(bladeAnimation){bladeAnimation.cancel();bladeAnimation=null;}
    if(activeBlade){activeBlade.remove();activeBlade=null;}
    if(activeReveal){activeReveal.remove();activeReveal=null;}
    activeLayer=null;activeTargetOpacity=null;
  };
  const wipe=(layer,target,from=0)=>{
    stopWipe(false);
    const reveal=layer.cloneNode(false);
    reveal.removeAttribute('id');
    reveal.style.display='block';
    reveal.style.opacity=String((target-from)/(1-from));
    reveal.style.clipPath='inset(0 0 100% 0)';
    reveal.style.zIndex='3';
    reveal.style.pointerEvents='none';
    layer.style.opacity=String(from);
    stage.append(reveal);
    const blade=document.createElement('div');
    blade.className='print-squeegee';
    blade.setAttribute('aria-hidden','true');
    const grip=document.createElement('span');grip.className='print-squeegee-grip';
    const edge=document.createElement('span');edge.className='print-squeegee-blade';
    blade.append(grip,edge);stage.append(blade);
    activeLayer=layer;activeBlade=blade;activeReveal=reveal;activeTargetOpacity=target;
    const finish=()=>{
      if(activeLayer!==layer)return;
      layer.style.opacity=String(target);
      reveal.remove();blade.remove();
      activeLayer=null;activeBlade=null;activeReveal=null;activeTargetOpacity=null;
      wipeAnimation=null;bladeAnimation=null;
    };
    if(typeof reveal.animate!=='function'||typeof blade.animate!=='function'){
      finish();return;
    }
    const timing={duration:1650,easing:'cubic-bezier(.22,.7,.2,1)',fill:'forwards'};
    wipeAnimation=reveal.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],timing);
    bladeAnimation=blade.animate([{transform:'translateY(-18px)'},{transform:'translateY('+String(stage.clientHeight+18)+'px)'}],timing);
    wipeAnimation.onfinish=finish;
  };
  const render=(animate=false)=>{
    const step=steps[current];
    layers.forEach((layer,index)=>{
      const seen=index<=step.layer;
      layer.style.display=seen?'block':'none';
      if(!seen){layer.style.opacity='0';layer.style.clipPath='none';return;}
      const layerPasses=steps.slice(0,current+1).filter(x=>x.layer===index);
      const lastPass=layerPasses.at(-1);
      const target=lastPass?lastPass.opacity:0;
      const previousPass=layerPasses.length>1?layerPasses[layerPasses.length-2].opacity:0;
      if(index===step.layer&&animate)wipe(layer,target,previousPass);
      else{layer.style.opacity=String(target);layer.style.clipPath='none';}
    });
    count.textContent='PRINT PASS '+String(current+1).padStart(2,'0')+' / 09';
    title.textContent=step.title;
    description.textContent='Estación '+step.station+' · pasada '+step.pass+' de '+step.total+'. Aplicación sobre el mismo registro central.';
    chip.style.background=step.color;
    ink.textContent=step.name;
    details.replaceChildren();
    const heading=document.createElement('p');heading.className='mesh-heading';heading.textContent='STATION '+step.station+' · PASS '+step.pass+' OF '+step.total;
    const list=document.createElement('div');list.className='mesh-list';
    const tag=document.createElement('span');tag.className='mesh-tag';tag.textContent='MESH '+step.mesh;list.append(tag);
    const recipe=document.createElement('p');recipe.className='mesh-recipe';recipe.textContent='INK ADDITIVES · No additive information supplied for this station.';
    details.append(heading,list,recipe);
    previous.disabled=current===0;
    next.disabled=current===steps.length-1;
    next.textContent=current===steps.length-2?'SHOW FINISHED SLEEVE SEQUENCE →':'NEXT PRINT PASS →';
    progress.forEach((item,index)=>item.classList.toggle('active',index<=current));
    finish.hidden=current!==steps.length-1;
  };
  const stopPlayback=()=>{
    if(timer!==null){clearInterval(timer);timer=null;}
    play.textContent='▶ PLAY';play.setAttribute('aria-pressed','false');
  };
  const advance=()=>{
    if(current<steps.length-1){current++;render(true);}
    if(current===steps.length-1)stopPlayback();
  };
  const startPlayback=()=>{
    if(timer!==null)return;
    if(current===steps.length-1){current=0;stopWipe(false);render(false);}
    play.textContent='Ⅱ PAUSE';play.setAttribute('aria-pressed','true');
    timer=window.setInterval(advance,2600);
  };
  play.addEventListener('click',()=>{if(timer===null)startPlayback();else{stopPlayback();stopWipe(true);}});
  previous.addEventListener('click',()=>{stopPlayback();stopWipe(true);if(current>0){current--;render(false);}});
  next.addEventListener('click',()=>{stopPlayback();stopWipe(true);if(current<steps.length-1){current++;render(false);}});
  reset.addEventListener('click',()=>{stopPlayback();stopWipe(false);current=0;render(false);});
  const pattern=stage.querySelector('.sleeve-print-pattern');
  if(pattern&&pattern.complete&&pattern.naturalWidth&&loading)loading.remove();
  else if(pattern&&loading){pattern.addEventListener('load',()=>loading.remove(),{once:true});pattern.addEventListener('error',()=>loading.remove(),{once:true});}
  render(false);
})();


// Nameplate: preserve the supplied 15 × 15 in print reference and animate the
// outlined letter contours as a laser-cut path (no source geometry is altered).
(()=>{
  const stage=document.getElementById('nameplateArtStage');
  const play=document.getElementById('nameplateLaserPlay');
  const reset=document.getElementById('nameplateLaserReset');
  const status=document.getElementById('nameplateLaserStatus');
  const loading=document.getElementById('nameplateArtLoading');
  if(!stage||!play||!reset||!status)return;
  let svg=null;
  let paths=[];
  let animations=[];
  const clearAnimations=()=>{
    animations.forEach(animation=>animation.cancel());
    animations=[];
    paths.forEach(path=>{
      path.style.strokeDasharray='';
      path.style.strokeDashoffset='';
      path.classList.remove('nameplate-laser-path');
    });
  };
  fetch('archivos/referencias/NAMEPLATE.svg')
    .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.text();})
    .then(source=>{
      const parsed=new DOMParser().parseFromString(source,'image/svg+xml');
      const sourceSvg=parsed.documentElement;
      if(sourceSvg.localName!=='svg'||parsed.querySelector('parsererror'))throw new Error('SVG inválido');
      sourceSvg.removeAttribute('width');
      sourceSvg.removeAttribute('height');
      sourceSvg.setAttribute('preserveAspectRatio','xMidYMid meet');
      sourceSvg.setAttribute('role','img');
      sourceSvg.setAttribute('aria-label','Referencia de nameplate: plasta Blocker y Metallic 877 C con contornos de corte');
      svg=document.importNode(sourceSvg,true);
      stage.replaceChildren(svg);
      paths=[...svg.querySelectorAll('.st2')];
      if(loading)loading.remove();
      if(!paths.length)throw new Error('No se encontraron los contornos delineados de corte');
      status.textContent='CUT PATH · '+paths.length+' VECTOR SEGMENTS READY';
    })
    .catch(error=>{
      if(loading)loading.textContent='NO SE PUDO CARGAR EL SVG · '+error.message;
      status.textContent='CUT PATH · UNAVAILABLE';
      play.disabled=true;
    });
  play.addEventListener('click',()=>{
    if(!paths.length)return;
    clearAnimations();
    play.disabled=true;
    status.textContent='LASER CUT · TRACING CONTOURS';
    const duration=420;
    paths.forEach((path,index)=>{
      let length=0;
      try{length=path.getTotalLength();}catch(_){return;}
      if(!Number.isFinite(length)||length<=0)return;
      path.classList.add('nameplate-laser-path');
      path.style.strokeDasharray=String(length);
      path.style.strokeDashoffset=String(length);
      const animation=path.animate(
        [{strokeDashoffset:String(length)},{strokeDashoffset:'0'}],
        {duration,delay:index*75,easing:'linear',fill:'forwards'}
      );
      animations.push(animation);
    });
    const totalDuration=duration+Math.max(0,paths.length-1)*75;
    window.setTimeout(()=>{
      paths.forEach(path=>{path.style.strokeDashoffset='0';});
      animations.forEach(animation=>animation.cancel());
      animations=[];
      play.disabled=false;
      status.textContent='LASER CUT · COMPLETE';
    },totalDuration+80);
  });
  reset.addEventListener('click',()=>{
    clearAnimations();
    play.disabled=!paths.length;
    status.textContent=paths.length?'CUT PATH · READY':'CUT PATH · LOADING';
  });
})();


// Nameplate laser-cut visualization: animate the outlined letter paths from the reference SVG.
(()=>{
  const stage=document.getElementById('nameplateArtStage');
  const overlay=document.getElementById('nameplateCutOverlay');
  const play=document.getElementById('nameplateCutPlay');
  const reset=document.getElementById('nameplateCutReset');
  const status=document.getElementById('nameplateCutStatus');
  const loading=document.getElementById('nameplateArtLoading');
  if(!stage||!overlay||!play||!reset||!status)return;

  const source='archivos/referencias/NAMEPLATE.svg';
  const svgNS='http://www.w3.org/2000/svg';
  let pathCount=0;

  const resetCut=()=>{
    overlay.classList.remove('is-cutting');
    overlay.querySelectorAll('path').forEach(path=>{
      path.style.animation='none';
      path.style.strokeDashoffset='1000';
    });
    play.setAttribute('aria-pressed','false');
    play.textContent='▶ RUN LASER CUT';
    status.textContent='CUT PATH · READY';
  };

  fetch(source)
    .then(response=>{if(!response.ok)throw new Error('No se pudo cargar el SVG');return response.text();})
    .then(markup=>{
      const parsed=new DOMParser().parseFromString(markup,'image/svg+xml');
      const sourceSvg=parsed.documentElement;
      const sourcePaths=[...parsed.querySelectorAll('path.st2')];
      if(sourceSvg.localName!=='svg'||parsed.querySelector('parsererror')||!sourcePaths.length)throw new Error('No se encontraron los delineados de corte');
      overlay.setAttribute('viewBox',sourceSvg.getAttribute('viewBox')||'0 0 2850.79 1520.99');
      sourcePaths.forEach((sourcePath,index)=>{
        const path=sourcePath.cloneNode(true);
        path.removeAttribute('class');
        path.setAttribute('fill','none');
        path.setAttribute('stroke','#ff4e36');
        path.setAttribute('stroke-width','5');
        path.setAttribute('stroke-linecap','round');
        path.setAttribute('stroke-linejoin','round');
        path.setAttribute('pathLength','1000');
        path.style.strokeDasharray='1000';
        path.style.strokeDashoffset='1000';
        path.style.setProperty('--cut-index',String(index));
        path.addEventListener('animationend',()=>{
          pathCount++;
          if(pathCount===sourcePaths.length){
            status.textContent='LASER PATH · COMPLETE';
            play.textContent='↻ RUN AGAIN';
            play.setAttribute('aria-pressed','false');
          }
        });
        overlay.append(path);
      });
      pathCount=0;
      if(loading)loading.remove();
      status.textContent='CUT PATH · '+sourcePaths.length+' OUTLINED VECTORS READY';
    })
    .catch(error=>{
      if(loading)loading.textContent='NAMEPLATE VECTOR COULD NOT LOAD';
      status.textContent='CUT PATH · VECTOR UNAVAILABLE';
      console.error(error);
    });

  play.addEventListener('click',()=>{
    if(!overlay.querySelector('path'))return;
    resetCut();
    pathCount=0;
    overlay.querySelectorAll('path').forEach(path=>{path.style.animation='';});
    void overlay.getBoundingClientRect();
    overlay.classList.add('is-cutting');
    play.setAttribute('aria-pressed','true');
    play.textContent='LASER CUTTING…';
    status.textContent='LASER ACTIVE · FOLLOWING OUTLINES';
  });
  reset.addEventListener('click',resetCut);
})();
