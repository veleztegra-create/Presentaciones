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
  const next=document.getElementById('printNext');
  const reset=document.getElementById('printReset');
  const progress=[...document.querySelectorAll('#printProgress span')];
  const finish=document.getElementById('printFinishLabel');
  const loading=document.getElementById('printArtLoading');
  const steps=[
    {title:'Blocker A',description:'Estación A · tinta BLOCKER CHT. El documento registra tres configuraciones de malla para esta pantalla.',color:'#b1b9bd',name:'BLOCKER CHT',note:'La base blanca B se reserva para los puntos del positivo 1.',meshes:['110/64','122/48','157/48'],records:3,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'White Base B',description:'Estación B · AQUAFLEX MAGNA V2 WHITE. Base blanca localizada exclusivamente debajo de los puntos del Field Silver 07R.',color:'#ffffff',name:'AQUAFLEX MAGNA V2 WHITE',note:'No extender esta base a PMS 877 C ni a College Navy 41S.',meshes:['198/48'],records:1,recipe:'Tinta blanca; sin mezcla adicional indicada en la secuencia.'},
    {title:'Positive 1 · Field Silver 07R',description:'Primera tinta de color. La secuencia registra dos configuraciones de malla para FIELD SILVER 07R.',color:'#b1b9bd',name:'FIELD SILVER 07R',note:'WITH WHITE BASE · La base blanca aplica únicamente a los puntitos de este positivo.',meshes:['157/48','122/48'],records:2,recipe:'3% CL500 + 5% ECOFLIX'},
    {title:'Positive 2 · PMS 877 C',description:'Segunda tinta de color. La secuencia registra dos configuraciones de malla para PMS 877 C.',color:'#8d9090',name:'PMS 877 C',note:'NO WHITE BASE · PMS 877 C se imprime directamente.',meshes:['198/48','157/48'],records:2,recipe:'Sin mezcla adicional indicada en la secuencia.'},
    {title:'Positive 3 · College Navy 41S',description:'Tercera tinta de color. Completa la separación y construye el acabado final.',color:'#2e3443',name:'COLLEGE NAVY 41S',note:'NO WHITE BASE · ALL SCREENS / FINISHED ARTWORK.',meshes:['198/48','157/48'],records:2,recipe:'10% MAT TOP COAT + 1.5% ANTITAC'}
  ];
  let current=0;
  const render=()=>{
    layers.forEach((layer,index)=>{
      const visible=index<=current;
      layer.hidden=!visible;
      layer.classList.toggle('is-final',current===steps.length-1&&visible);
    });
    const step=steps[current];
    count.textContent=current===steps.length-1?'ALL SCREENS / FINISHED':'SCREEN '+String(current+1).padStart(2,'0')+' / 05';
    title.textContent=step.title;
    description.textContent=step.description;
    chip.style.background=step.color;
    colorName.textContent=step.name;
    note.textContent=step.note;
    if(meshDetails){
      meshDetails.replaceChildren();
      const heading=document.createElement('p');heading.className='mesh-heading';heading.textContent='MESH / MALLA · '+step.records+' PRINT RECORD'+(step.records===1?'':'S');
      const list=document.createElement('div');list.className='mesh-list';
      step.meshes.forEach(mesh=>{const tag=document.createElement('span');tag.className='mesh-tag';tag.textContent=mesh;list.append(tag);});
      const recipe=document.createElement('p');recipe.className='mesh-recipe';recipe.textContent='INK ADDITIVES · '+step.recipe;
      meshDetails.append(heading,list,recipe);
    }
    previous.disabled=current===0;
    next.disabled=current===steps.length-1;
    next.textContent=current===steps.length-2?'SHOW FINISHED ARTWORK →':'NEXT SCREEN →';
    progress.forEach((item,index)=>item.classList.toggle('active',index<=current));
    finish.hidden=current!==steps.length-1;
  };
  Promise.all(layers.map(layer=>new Promise(resolve=>{
    if(layer.complete&&layer.naturalWidth){resolve();return;}
    layer.addEventListener('load',resolve,{once:true});
    layer.addEventListener('error',resolve,{once:true});
  }))).then(()=>{if(loading)loading.remove();});
  previous.addEventListener('click',()=>{if(current>0){current--;render();}});
  next.addEventListener('click',()=>{if(current<steps.length-1){current++;render();}});
  reset.addEventListener('click',()=>{current=0;render();});
  render();
})();
