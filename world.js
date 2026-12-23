const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const stops=[...document.querySelectorAll('section')]
const links=[...document.querySelectorAll('header a')]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const green='#86ffb1', dark='#061710', mid='#235d43', white='#e3ffea'
const rect=(x,y,w,h,color)=>{
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
const noise=i=>Math.abs(Math.sin(i*78.23+19)*142.8)%1
let W,H,X,Y,portrait,turn=0,positions,previous=-1
function resize(){
  const scale=Math.max(2,Math.round(innerWidth/540))
  W=canvas.width=Math.round(innerWidth/scale)
  H=canvas.height=Math.round(innerHeight/scale)
  portrait=innerWidth<=850 && innerHeight>600
  Y=Math.round(H*(portrait?.56:.44))
  positions=stops.map(s=>s.offsetTop)
  schedule()
}
function skyline(p){
  const sky=c.createLinearGradient(0,0,0,Y)
  sky.addColorStop(0,'#010706')
  sky.addColorStop(.7,'#0a291e')
  sky.addColorStop(1,'#306348')
  rect(0,0,W,Y,sky)
  for(let i=0;i<180;i++){
    const x=noise(i)*W,y=noise(i+300)*Y
    rect(x,y,1,1,i%7?mid:green)
    if(i%27===0){rect(x-1,y,3,1,green);rect(x,y-1,1,3,green)}
  }
  for(let j=-15;j<=15;j++){
    const w=2*Math.floor(Math.sqrt(230-j*j))
    if(j<4||j%3)rect(W*.72-turn*W*.08-w/2,Y*.31+j,w,1,'#abdcb9')
  }
  for(let k=0;k<2;k++){
    for(let i=-2;i<W/13+5;i++){
      const x=i*13-((p*(k+1)*4+turn*W*.1)%13),h=noise(i+k*71)*Y*(k?.29:.46)
      rect(x,Y-h,14,h+1,k?'#061b15':'#153d2d')
      rect(x+7,Y-h-5,1,6,mid)
      for(let m=3;m<h;m+=4)for(let n=2;n<12;n+=4)
        if(noise(i*m+n)>.55)rect(x+n,Y-h+m,2,1,k?mid:'#38755a')
    }
  }
}
function floor(p){
  rect(0,Y,W,H-Y,dark)
  for(let y=0;y<H-Y;y++){
    const r=1+y*(portrait?.58:1.14)
    rect(X-r,Y+y,2*r,1,'#0d281e')
    for(const side of [-1,1]){
      rect(X+side*r,Y+y,2,1,mid)
      rect(X+side*r*.83,Y+y,1,1,'#367153')
      if((Math.log(r)*5-p*8+100)%2<.77)rect(X+side*r*.93,Y+y,Math.ceil(r*.027),1,green)
    }
  }
  for(let i=0;i<22;i++){
    const y=4*Math.exp((i+p*4)%22*.21)
    rect(0,Y+y,W,1,'#194231')
  }
}
function tower(x,y,s,index){
  c.save()
  c.translate(Math.round(x),Math.round(y))
  c.scale(s,s)
  const height=72+index%3*8
  rect(-22,-height-8,43,9,mid)
  rect(12,-height-24,1,24,green)
  rect(11,-height-25,3,3,white)
  for(let i=0;i<3;i++)rect(-18+i*6,-height-12,4,5,'#468460')
  rect(-33,-height,66,height,mid)
  rect(-32,1-height,64,height-2,dark)
  rect(-33,-height,66,2,green)
  rect(-39,-height+7,78,23,green)
  rect(-38,-height+8,76,21,'#0e3828')
  c.fillStyle=white
  c.textAlign='center'
  c.font='bold 14px monospace'
  c.fillText(stops[index].dataset.icon,0,24-height)
  for(let i=-1;i<=1;i++){
    rect(i*20-9,33-height,18,height-36,'#214c39')
    for(let j=36-height;j<-5;j+=6){
      rect(i*20-8,j,16,5,'#03110c')
      rect(i*20-6,j+2,7,1,mid)
      rect(i*20+4,j+1,2,2,noise(i+j)>.45?green:mid)
    }
  }
  rect(-36,-3,72,3,mid)
  rect(-34,-3,14,1,white)
  c.restore()
}
const sprite=[
'     gggggg','   ggmmmmmmg','  gmmmdmmmmmg','  gmddddmmddg','  gdddddddddg','  gdddddddddg','  mwdddddddwm','   mmdddddmm','     mwwwm','   ggggggggg','  gmmmmmmmmmg',' gmggmmmmmggmg',' gmmdgggggdmmg',' gmddddddddmmg',' gmddwwdwddmmg',' gmdddwwdddmmg',' gmdmmmmmmddmg',' wmddggggdddmw',' wwdddddddddww','   mmmmmmmmm']
function walker(progress,entry){
  const size=Math.max(1,Math.round(H/128))
  const step=Math.sin(progress*Math.PI*16+entry*12)
  const y=Math.min(H*.89,H-54*H/innerHeight)+entry*H*.38
  rect(W/2-10*size,y,20*size,2*size,'#010a06')
  c.save()
  c.translate(W/2-7*size,Math.round(y-size*(26+Math.abs(step))))
  c.scale(size,size)
  for(const d of [-1,1]){
    const x=d<0?3:8
    rect(x,20,3,5+d*step*2,mid)
    rect(x,24+d*step*2,4,2,dark)
    rect(x,26+d*step*2,4,1,green)
  }
  sprite.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(ch!==' ')rect(i+Math.round(turn*(j<9?1.6:j<19?.8:0)),j,1,1,({g:green,m:mid,d:'#020906',w:white})[ch])
  }))
  c.restore()
}
const started=performance.now()
// Safari may suspend animation frames in an obscured window.
function requestPaint(callback){
  let pending=true
  function paint(){
    if(!pending)return
    pending=false
    cancelAnimationFrame(id)
    clearTimeout(timer)
    callback(performance.now())
  }
  const id=requestAnimationFrame(paint)
  const timer=setTimeout(paint,100)
  return ()=>{pending=false;cancelAnimationFrame(id);clearTimeout(timer)}
}
let frame
function schedule(){if(!frame)frame=requestPaint(draw)}
function draw(now){
  frame=0
  let i=positions.findLastIndex(y=>y<=scrollY+1)
  i=Math.max(0,i)
  const p=i+Math.max(0,(scrollY-positions[i])/(positions[i+1]-positions[i]||Infinity))
  const current=Math.min(stops.length-1,Math.round(p))
  if(previous!==current){
    previous=current
    links.forEach((link,n)=>n===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
    document.querySelector('output').textContent='0'+(current+1)+' / 0'+stops.length+' · '+stops[current].id
    const back=document.querySelector('#back'), next=document.querySelector('#next')
    back.href=links[Math.max(0,current-1)].href
    back.style.visibility=current?'visible':'hidden'
    next.href=links[(current+1)%links.length].href
    next.textContent=current===links.length-1?'Home ↑':'Next ↓'
    document.querySelector('footer').hidden=false
  }
  // Ease into a stop, turn toward its rack, and look straight ahead in transit.
  const dist=Math.abs(p-current)
  const phase=p-Math.floor(p)
  const passing=ride && current!==ride.to && current!==ride.from
  const transit=ride?ease(Math.min(Math.abs(p-ride.start),Math.abs(p-ride.to))/.34):0
  const travel=ease((phase-.23)/.54)
  const pos=reduce.matches?current:p+(travel-phase)*.9*(1-transit)
  const atJob=current>0 && current<stops.length-1
  turn=atJob && !passing ? (current%2?1:-1)*(1-ease(dist/.3)) : 0
  if(reduce.matches && atJob)turn=current%2?1:-1
  X=Math.round(W*(.5-turn*(portrait?.12:.14)))
  skyline(pos)
  floor(pos)
  // Roadside signal posts and stations share a single perspective projection.
  for(let j=50;j>=-1;j--){
    const z=1+j*.55-pos*4.1
    if(z<.38||z>12)continue
    const dy=H*(portrait?.22:.28)/z
    const r=dy*(portrait?.69:1.28)
    for(const side of [-1,1]){
      const x=X+side*r,y=Y+dy,h=dy*.26
      rect(x,y-h,Math.max(1,h*.12),h,mid)
      rect(x-h*.05,y-h,Math.max(1,h*.22),Math.max(1,h*.18),green)
    }
  }
  for(let n=stops.length-2;n>=1;n--){
    const z=1+(n-pos)*4.1
    if(z<.26||z>15)continue
    const side=n%2?1:-1
    const width=Math.min(W*.32,H*(portrait?.14:.35))
    const offset=W*(portrait?.42:.36)
    tower(X+side*offset/z,Y+H*(portrait?.23:.29)/z,width/(70*z),n)
  }
  stops.forEach((stop,n)=>{
    const card=stop.firstElementChild
    const alpha=reduce.matches?1:1-ease((dist-.12)/.13)
    const visible=n===current && !passing && alpha>0
    card.classList.toggle('visible',visible)
    card.inert=!visible
    if(visible)card.style.setProperty('--alpha',alpha)
  })
  const entry=reduce.matches||scrollY?0:Math.max(0,1-(now-started)/1000)
  walker(pos+turn*.013,entry*entry)
  if(entry)schedule()
}
let ride=null
function ease(x){
  x=Math.min(1,Math.max(0,x))
  return x*x*(3-2*x)
}
function interrupt(){
  if(ride)ride.frame()
  ride=null
  schedule()
}
for(const type of ['wheel','touchstart','pointerdown','keydown','resize'])
  addEventListener(type,interrupt,{passive:true})
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"],footer a')
  if(!link||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  const to=links.findIndex(a=>a.hash===link.hash)
  if(to<0)return
  event.preventDefault()
  interrupt()
  const initial=scrollY,start=initial/positions[1],time=performance.now()
  const trip=ride={start,from:Math.round(start),to}
  const duration=550+Math.abs(start-to)*680
  function tick(now){
    if(ride!==trip)return
    const t=reduce.matches?1:Math.min(1,(now-time)/duration)
    scrollTo({top:initial+(positions[to]-initial)*ease(t),behavior:'instant'})
    schedule()
    if(t<1)trip.frame=requestPaint(tick)
    else{
      ride=null
      if(location.hash!==link.hash)history.pushState(null,'',link.hash)
      stops[to].tabIndex=-1
      stops[to].focus({preventScroll:true})
    }
  }
  trip.frame=requestPaint(tick)
})
document.documentElement.classList.add('route')
addEventListener('resize',resize)
addEventListener('scroll',schedule,{passive:true})
reduce.addEventListener('change',schedule)
resize()
frame()
draw(performance.now())

// Settle near a stop when manual scrolling ends, leaving the middle of the road free.
let settle
addEventListener('scroll',()=>{
  clearTimeout(settle)
  if(ride||reduce.matches)return
  settle=setTimeout(()=>{
    if(ride||reduce.matches)return
    const n=Math.round(scrollY/positions[1])
    const delta=Math.abs(scrollY-positions[n])
    if(delta>2 && delta<positions[1]*.23)links[n].click()
  },240)
},{passive:true})
