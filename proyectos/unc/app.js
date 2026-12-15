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

  const renderState=()=>{
    if(!artwork)return;
    artwork.classList.toggle('is-scaled',scaled);
    artwork.classList.toggle('offset-active',expanded);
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
      artwork=document.importNode(svg,true);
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