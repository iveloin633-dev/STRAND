/* ===== hero: the living portfolio and the gold thread =====
   Three real Strand builds float in perspective. A gold thread runs through them,
   draws itself in once, and leans toward the cursor. Everything here is CSS transforms
   and one small SVG, so the page is readable the moment it loads. */
(function(){
  'use strict';
  var d=document, art=d.getElementById('art'); if(!art) return;
  var mq=function(q){ return !!(window.matchMedia&&matchMedia(q).matches); };
  var RM=mq('(prefers-reduced-motion: reduce)'), fine=mq('(hover:hover) and (pointer:fine)');
  var svg=art.querySelector('.thr'), paths=art.querySelectorAll('.thr-path'), panes=art.querySelectorAll('.pn');

  // <snippet>
  // The thread: a Catmull-Rom spline through 7 anchors.
  // Each anchor leans toward the cursor by its depth,
  // so the curve bends instead of sliding.
  var PTS=[ // x, y, depth
    [-40,470,0], [150,300,.6], [352,196,1], [556,104,.7],
    [612,318,1.2], [430,520,.8], [700,560,0]
  ];
  function spline(mx,my){
    var p=PTS.map(function(a){
      return [a[0]+mx*18*a[2], a[1]+my*14*a[2]];
    });
    var s='M'+p[0];
    for(var i=0;i<p.length-1;i++){
      var a=p[i-1]||p[i], b=p[i], c=p[i+1], e=p[i+2]||c;
      var c1=[b[0]+(c[0]-a[0])/6, b[1]+(c[1]-a[1])/6];
      var c2=[c[0]-(e[0]-b[0])/6, c[1]-(e[1]-b[1])/6];
      s+=' C'+c1.map(f1)+' '+c2.map(f1)+' '+c;
    }
    return s;
  }
  function f1(v){ return v.toFixed(1); }
  // </snippet>

  function setPath(mx,my){ var s=spline(mx,my); for(var i=0;i<paths.length;i++) paths[i].setAttribute('d',s); }
  setPath(0,0);
  art.classList.add('ready');

  /* only animate while the hero is on screen */
  var on=true;
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){
    on=es[0].isIntersecting; art.classList.toggle('off',!on);
    if(svg&&svg.pauseAnimations){ if(on) svg.unpauseAnimations(); else svg.pauseAnimations(); }
  },{threshold:0}).observe(art);

  /* the cursor: panels drift by depth, the thread bends. The loop sleeps once it settles. */
  if(fine&&!RM){
    var tx=0, ty=0, x=0, y=0, raf=0, depth=[.55,.4,1];
    var hero=d.getElementById('hero')||art;
    function tick(){
      raf=0; x+=(tx-x)*.08; y+=(ty-y)*.08;
      for(var i=0;i<panes.length;i++) panes[i].style.transform='translate3d('+(x*14*depth[i]).toFixed(2)+'px,'+(y*10*depth[i]).toFixed(2)+'px,0)';
      setPath(x,y);
      if(Math.abs(tx-x)>.002||Math.abs(ty-y)>.002) raf=requestAnimationFrame(tick);
    }
    function wake(){ if(!raf&&on) raf=requestAnimationFrame(tick); }
    hero.addEventListener('pointermove',function(e){
      var r=art.getBoundingClientRect();
      tx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width)*2-1));
      ty=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height)*2-1)); wake();
    },{passive:true});
    hero.addEventListener('pointerleave',function(){ tx=0; ty=0; wake(); });
  }

  /* </> hand-coded: shows the real snippet above, read straight from this file */
  var chip=d.getElementById('codeChip'), pop=d.getElementById('codePop'), pre=pop&&pop.querySelector('code'), loaded=false;
  if(!chip||!pop) return;
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function paint(src){
    return esc(src).split('\n').map(function(l){
      var c=l.indexOf('//'), code=c>-1?l.slice(0,c):l, cm=c>-1?'<span class="c">'+l.slice(c)+'</span>':'';
      code=code.replace(/\b(var|function|return|for)\b/g,'<span class="k">$1</span>')
               .replace(/\b(\d*\.?\d+)\b/g,'<span class="n">$1</span>')
               .replace(/\b(spline|map|toFixed|f1)\b/g,'<span class="f">$1</span>');
      return code+cm;
    }).join('\n');
  }
  function load(){
    if(loaded) return; loaded=true;
    var me=d.querySelector('script[src*="hero.js"]');
    fetch(me?me.src:'hero.js').then(function(r){ return r.text(); }).then(function(t){
      var a=t.indexOf('// <snippet>'), b=t.indexOf('// </snippet>'); if(a<0||b<0) throw 0;
      var lines=t.slice(a,b).split('\n').slice(1), ind=Math.min.apply(null,lines.filter(function(l){ return l.trim(); }).map(function(l){ return l.match(/^\s*/)[0].length; }));
      pre.innerHTML=paint(lines.map(function(l){ return l.slice(ind); }).join('\n').replace(/\s+$/,''));
    }).catch(function(){ chip.parentNode.hidden=true; });
  }
  var open=false, hoverT=0;
  function set(v){ open=v; chip.setAttribute('aria-expanded',v); pop.classList.toggle('on',v); if(v) load(); }
  chip.addEventListener('click',function(){ set(!open); });
  if(fine){
    chip.addEventListener('pointerenter',function(){ load(); clearTimeout(hoverT); set(true); });
    chip.parentNode.addEventListener('pointerleave',function(){ hoverT=setTimeout(function(){ set(false); },220); });
    pop.addEventListener('pointerenter',function(){ clearTimeout(hoverT); });
  }
  d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&open){ set(false); chip.focus(); } });
  d.addEventListener('click',function(e){ if(open&&!chip.parentNode.contains(e.target)) set(false); });
})();
