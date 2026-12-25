(() => {
  const stage = document.querySelector('.golden-stage')
  const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d')
  const portrait = matchMedia('(max-width:760px), (max-aspect-ratio:1/1)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const button = document.querySelector('.golden .motion')
  let seed = 120
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  // Draw independent translucent cloud banks above the sea.
  const mist = document.createElement('canvas')
  mist.width = 1200
  mist.height = 260
  const sky = mist.getContext('2d')
  for(let i=0;i<320;i++) {
    const x=rand()*1100+50, y=145-45*Math.sin(x/210)+(rand()-.5)*85
    sky.save()
    sky.translate(x,y)
    sky.rotate(-.16)
    sky.scale(1,.17+rand()*.21)
    const glow = sky.createRadialGradient(0,0,0,0,0,100)
    glow.addColorStop(0,'rgba(255,235,201,.09)')
    glow.addColorStop(1,'rgba(255,237,210,0)')
    sky.fillStyle=glow
    sky.fillRect(-100,-100,200,200)
    sky.restore()
  }
  // Each tip follows the preceding joint, with a delayed response to gusts.
  function twig(length,depth) {
    const phase=rand()*6.28, angle=(rand()-.48)*.35
    const leaves=Array.from({length:7},(_,i)=>({
      angle:(i%2?1:-1)*(.35+rand()*.92), length:16+rand()*19,
      color:['#332918','#251c10','#43351b','#514323','#241907'][Math.floor(rand()*5)]
    }))
    const forks=depth?[twig(length*.68,depth-1),twig(length*.72,depth-1)]:[]
    return (t,wind)=>{
      ctx.save()
      ctx.rotate(angle+wind*(.065-.012*depth)+.025*Math.sin(t*2+phase))
      const step=length/7
      for(let i=0;i<7;i++){
        ctx.rotate(.033+.014*Math.sin(t*1.6+phase-i*.3))
        ctx.fillStyle='#322111'
        ctx.fillRect(-1,-.65-depth*.6,step+2,1.3+depth*1.2)
        ctx.translate(step,0)
        if(i===3 && depth){
          ctx.save();ctx.rotate(-.57);forks[0](t-.17,wind);ctx.restore()
        }
        if(depth<2){
          const leaf=leaves[i], l=leaf.length
          ctx.save()
          ctx.rotate(leaf.angle+.15*wind+.11*Math.sin(t*3+i+phase))
          ctx.fillStyle=leaf.color
          ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(l*.48,-8,l,1)
          ctx.quadraticCurveTo(l*.4,5,0,0);ctx.fill()
          ctx.restore()
        }
      }
      if(depth) forks[1](t-.2,wind)
      ctx.restore()
    }
  }
  const boughs = [twig(110,3),twig(94,3),twig(92,2),twig(85,2)]
  let sx,sy,offsetX,offsetY,small
  function resize(){
    small=portrait.matches
    const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio,1.5)
    canvas.width=w*d; canvas.height=h*d
    const W=1839,H=855
    sx=sy=Math.max(w/W,h/H)*d
    offsetX=(w*d-W*sx)*(small?.94:.23)
    offsetY=(h*d-H*sy)*(.1)
    draw()
  }
  let elapsed=0,frame=0,last=0,seen=false,paused=reduced.matches
  function draw(){
    const t=elapsed/1000
    ctx.resetTransform()
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(sx,0,0,sy,offsetX,offsetY)
    ctx.save()
    ctx.globalAlpha=.54
    for(let i=0;i<3;i++){
      const x=((t*16+i*520)%1560)+580
      ctx.drawImage(mist,x,223-x*.10,480,118)
    }
    // Fade the moving cloud banks into the open sky before they reach the trees or roof.
    ctx.globalCompositeOperation='destination-in'
    ctx.translate(1060,195)
    ctx.rotate(-.19)
    ctx.scale(261,112)
    const edge=ctx.createRadialGradient(0,0,.2,0,0,1)
    edge.addColorStop(0,'black')
    edge.addColorStop(1,'transparent')
    ctx.fillStyle=edge
    ctx.fillRect(-40,-40,80,80)
    ctx.restore()
    const wind=Math.sin(t*1.31)*.62+Math.sin(t*2.35)*.27+.32*Math.sin(t*.62)
    const stems=[[1510,22,2.4],[1412,49,2.9],[1739,200,2.42],[1550,93,1.8]]
    stems.forEach(([x,y,a],i)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(.68,.68);boughs[i](t,wind+.3*Math.sin(t*1.8+i));ctx.restore()
    })
  }
  function tick(now){
    if(now-last>40){
      elapsed+=Math.min(now-last,80);last=now;draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    if(!paused && seen && !document.hidden) frame=requestAnimationFrame(tick)
    const ar=document.documentElement.lang==='ar'
    button.classList.toggle('paused',paused)
    button.setAttribute('aria-label',paused?(ar?'تشغيل الحركة':'Play animation'):(ar?'إيقاف الحركة مؤقتاً':'Pause animation'))
  }
  button.hidden=false
  button.onclick=()=>{paused=!paused;sync()}
  reduced.onchange=()=>{paused=reduced.matches;sync()}
  document.addEventListener('visibilitychange',sync)
  document.addEventListener('lana-language',sync)
  new ResizeObserver(resize).observe(stage)
  new IntersectionObserver(([entry])=>{
    seen=entry.isIntersecting
    document.body.classList.toggle('past-cover',!seen)
    sync()
  }).observe(stage)
  resize()
})()

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (!mobileNav.hidden) burger.click()
  if (waPanel.classList.contains('open')) document.getElementById('waFab').click()
})
