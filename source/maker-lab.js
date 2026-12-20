import {dimensions, defaults, lettering, radius, relief} from './layout.js'
class Nameplate extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return
    const root = this.attachShadow({mode:'open'})
    root.innerHTML = `
<style>
:host{display:block;margin-top:38px;color:#f6f5ff;--glow:#b286ff}
*{box-sizing:border-box}
button,input{font:inherit;color:inherit;border:0;background:none}
button{cursor:pointer}
button:hover{color:white;filter:brightness(1.2)}
:focus-visible{outline:2px solid #8de3ff;outline-offset:4px}
.lab{display:grid;grid-template-columns: minmax(0,1fr) clamp(310px,30%,390px);border:1px solid #ffffff21;border-radius:26px;overflow:hidden;background:#101422}
.stage{position:relative;overflow:hidden;display:grid;place-items:center;min-height:420px;container-type:inline-size;isolation:isolate;background:radial-gradient(ellipse at 52% 48%,#242944,#080b16 76%)}
.stage:before{content:"";position:absolute;inset:0;background-image:linear-gradient(#b6bbff12 1px,transparent 1px),linear-gradient(90deg,#b6bbff12 1px,transparent 1px);background-size:38px 38px;mask-image:radial-gradient(ellipse,black,transparent 78%)}
.hint,.meta{pointer-events:none}.meta,.hint,.reset{position:absolute;color:#c7cbe2;font-size:13px}
.meta{left:22px;top:23px;font:11px monospace;letter-spacing:.12em}
.reset{top:12px;right:14px;display:flex;align-items:center;gap:6px;padding:10px}
.hint{bottom:22px;text-align:center}
.view{position:absolute;inset:0;display:grid;place-items:center;perspective:140cqw;width:100%;height:100%;cursor:grab;touch-action:pinch-zoom;user-select:none;-webkit-user-select:none}
.view:active{cursor:grabbing}
.view:focus-visible{outline-offset:-6px}
.plate{position:relative;transform-style:preserve-3d;pointer-events:none}
.layer{position:absolute;inset:0;border-radius:var(--corner);background:linear-gradient(90deg,#424969,#0c0c19 5%,#24293d 90%,#555975);transform:translateZ(var(--depth))}
.base{background:#121626;box-shadow:0 14px 24px #000a}
.on .base{box-shadow:0 4px 5px var(--glow),0 9px 28px color-mix(in srgb,var(--glow) 56%,transparent),0 17px 50px #000a}
.face{display:grid;place-items:center;background:linear-gradient(var(--angle,153deg),#464e67,#1f253b 31%,#101322 67%,#2d324b);box-shadow:inset 0 0 0 1px #a4abc188,inset 0 2px 2px #ffffff38,inset 0 -3px 5px #0008;transform-style:preserve-3d}
.text{position:absolute;inset:0;width:100%;height:100%;fill:#9da4bc;overflow:visible;transform:translateZ(var(--rise));filter:drop-shadow(0 2px 1px #000a)}
.on .text{fill:color-mix(in srgb,var(--glow) 65%,white);filter:drop-shadow(0 0 2px var(--glow)) drop-shadow(0 0 6px color-mix(in srgb,var(--glow) 60%,transparent))}
.on .start{animation:ignite .32s backwards}
@keyframes ignite{from{fill:#64657c}55%{fill:white}}
.sizes{display:grid;gap:10px}
.size{display:grid;grid-template-columns:1fr 82px;align-items:center;column-gap:12px;font-size:14px;font-weight:600}
.size input[type=range]{grid-column:1;width:100%;margin:0;height:24px;accent-color:#b18bff;cursor:pointer}
.value{grid-column:2;grid-row:1/3;display:flex;align-items:center;gap:2px;padding:7px 6px;border-radius:8px;border:1px solid #ffffff30;background:#080c17;color:#b6bbce;font:12px monospace}
.value input{width:100%;min-width:0;color:white;font:14px monospace;text-align:right;padding:2px}
.controls{min-width:0;display:grid;align-content:center;gap:19px;padding:26px;border-left:1px solid #ffffff18}
.row,.palette,.power{display:flex;align-items:center;justify-content:space-between;gap:6px}
.row{font-size:14px;font-weight:600;margin-bottom:12px}
output{font:12px monospace;color:#b6bbce}
input[type=text]{width:100%;padding:15px 12px;background:#080c17;border:1px solid #ffffff30;border-radius:10px}
.palette button,.custom{width:32px;height:32px;border-radius:50%;background:var(--ink);position:relative;border:3px solid #101422;box-shadow:0 0 0 1px #ffffff24}
.palette [aria-pressed=true],.custom:focus-within,.custom.active{box-shadow:0 0 0 2px white}
.custom{background:conic-gradient(#ef609d,#ffca56,#50ffc1,#569fff,#ef609d);overflow:hidden}
.custom input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.power{justify-content:center;gap:10px;padding:15px;background:#7543dc;border-radius:30px;font-weight:600}
.power[aria-pressed=true]{background:#24293d}
.export{width:100%;background:#8654ef linear-gradient(110deg,#7133e2,#8649f3);font-weight:600;display:flex;align-items:center;justify-content:center;gap:10px;padding:15px;border-radius:30px}
.export:disabled{opacity:.6;cursor:wait}
.print{margin-top:-12px}
.note{font-size:12px;line-height:1.5;color:#bcc1d6;text-align:center;margin:12px 0 0}
.status{font-size:13px;color:#e0d1ff;text-align:center;line-height:1.5;overflow-wrap:anywhere}
.status:not(:empty){margin-top:10px}
.dot{width:9px;height:9px;border-radius:50%;background:#bbb}
.on .dot{background:var(--glow);box-shadow:0 0 12px var(--glow)}
@media(max-width:860px){.lab{grid-template-columns:100%}.stage{min-height:clamp(258px,62vw,390px)}.controls{border:0;border-top:1px solid #ffffff18;padding:21px;gap:17px}.palette{max-width:355px}.hint{font-size:12px}}
@media(prefers-reduced-motion:reduce){.on .start{animation:none}}
</style>
<div class="lab">
  <div class="stage">
    <div class="view" tabindex="0" role="button" aria-label="Nameplate power" aria-describedby="hint">
      <div class="plate" aria-hidden="true"><div class="layer base"></div><div class="layer face"><svg class="text"></svg></div></div>
    </div>
    <span class="meta"></span>
    <button class="reset"><span aria-hidden="true">↺</span> Reset view</button>
    <div id="hint" class="hint">Drag or use arrows to rotate · Tap to toggle power</div>
  </div>
  <div class="controls">
    <div><div class="row"><label for="letters">Lettering</label><output id="count"></output></div>
    <input id="letters" type="text" maxlength="24" value="F. AMARAL &amp; CO" autocomplete="off" spellcheck="false" placeholder="Your name"></div>
    <div class="sizes"></div>
    <div><div class="row">Light colour <output id="hex"></output></div>
    <div class="palette"><label class="custom"><input type="color" aria-label="Custom light colour"></label></div></div>
    <button class="power"><span class="dot"></span><span></span></button>
    <div class="print">
      <button class="export" aria-describedby="spec"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>Download STL</button>
      <p class="note" id="spec"><span id="measure"></span><br>STL excludes colour and lighting.</p>
      <div class="status" role="status"></div>
    </div>
  </div>
</div>`
    const $ = selector => root.querySelector(selector)
    const view = $('.view'), plate = $('.plate'), face = $('.face'), letters = $('#letters')
    const power = $('.power'), label = $('.text'), picker = $('.custom input')
    const layers = [$('.base')]
    for (let i=1; i<24; i++) {
      const side = document.createElement('div')
      side.className = 'layer'
      face.before(side)
      layers.push(side)
    }
    layers.push(face)
    const size = {...defaults}
    for (const [key,[min,max,step,value]] of Object.entries(dimensions)) {
      const name = key==='thickness' ? 'Base thickness' : key[0].toUpperCase()+key.slice(1)
      const row = document.createElement('div')
      row.className='size'
      row.innerHTML='<label for="'+key+'">'+name+'</label><input type="range" id="'+key+'"><div class="value"><input type="number" aria-label="'+name+' in millimetres">mm</div>'
      $('.sizes').append(row)
      const [slider,number]=row.querySelectorAll('input')
      for(const input of [slider,number]) Object.assign(input,{min,max,step,value})
      function update() {
        size[key]=slider.valueAsNumber
        slider.setAttribute('aria-valuetext',slider.value+' millimetres')
        status.textContent=''
        write(false)
      }
      slider.oninput=()=>{number.value=slider.value;update()}
      number.oninput=()=>{
        if(number.value!=='' && number.validity.valid){slider.value=number.value;update()}
      }
      number.onblur=()=>{
        if(number.value!=='') slider.value=number.value
        number.value=slider.value
        update()
      }
      number.onkeydown=e=>{if(e.key==='Enter') number.blur()}
    }
    function fit() {
      const {width,height,thickness}=size
      if (!view.clientWidth || !view.clientHeight) return
      const px=Math.min(view.clientWidth*.78/width, (view.clientHeight-95)/(height+thickness),600/width)
      plate.style.width=width*px+'px'
      plate.style.height=height*px+'px'
      plate.style.setProperty('--corner',radius*px+'px')
      plate.style.setProperty('--rise',relief*px+'px')
      layers.forEach((el,i)=>el.style.setProperty('--depth',(i/24-.5)*thickness*px+'px'))
      rotate(pitch,yaw)
    }
    function write(animate) {
      const {width,height,thickness}=size
      $('.meta').textContent=[width,height,thickness].join(' × ')+' MM'
      $('#measure').textContent='Raised text +'+relief+' mm · Total '+Number((thickness+relief).toFixed(1))+' mm'
      $('#count').textContent=letters.value.length+' / 24'
      fit()
      label.setAttribute('viewBox',[-width/2,-height/2,width,height].join(' '))
      label.replaceChildren()
      if(!letters.value.trim()) return
      let chars
      try { chars=lettering(letters.value,size) }
      catch(error) {status.textContent=error.message;return}
      chars.forEach((polys,index)=>{
        const path=document.createElementNS('http://www.w3.org/2000/svg','path')
        path.setAttribute('d',polys.flat().map(ring=>'M'+ring.map(([x,y])=>x+','+(-y)).join('L')+'Z').join(''))
        path.setAttribute('fill-rule','evenodd')
        if(animate) {
          path.classList.add('start')
          path.style.animationDelay=index*Math.min(88,1300/chars.length)+'ms'
        }
        label.append(path)
      })
    }
    let on = true
    function setPower(value) {
      on = value
      $('.lab').classList.toggle('on',on)
      for (const button of [view,power]) button.setAttribute('aria-pressed',String(on))
      power.lastElementChild.textContent = on ? 'Power off' : 'Power on'
      write(on)
    }
    function colour(hex) {
      $('.lab').style.setProperty('--glow',hex)
      $('#hex').textContent = hex.toUpperCase()
      picker.value = hex
      for (const button of root.querySelectorAll('.palette button'))
        button.setAttribute('aria-pressed',String(button.value===hex))
      $('.custom').classList.toggle('active',!$('.palette [aria-pressed=true]'))
    }
    for (const [name,hex] of Object.entries({Violet:'#b286ff',Ice:'#44d9ff',Mint:'#45f6bf',Amber:'#ffac49',Rose:'#ff5788',White:'#ffffff'})) {
      const button = document.createElement('button')
      button.value = hex
      button.title = name
      button.setAttribute('aria-label',name)
      button.style.setProperty('--ink',hex)
      button.onclick = ()=>colour(hex)
      $('.custom').before(button)
    }
    picker.oninput = ()=>colour(picker.value)
    const download = $('.export'), status = $('.status')
    letters.oninput = ()=>{status.textContent='';write(false)}
    download.onclick = async ()=>{
      const text = letters.value.trim()
      if (!text) {
        status.textContent='Enter lettering to download your nameplate.'
        letters.focus()
        return
      }
      download.disabled=true
      status.textContent='Preparing your STL…'
      try {
        const {makeSTL} = await import('./stl.js')
        if (text !== letters.value.trim()) return
        const file = new Blob([makeSTL(text,size)], {type:'model/stl'})
        const url = URL.createObjectURL(file)
        const link = document.createElement('a')
        link.href = url
        link.download = 'nameplate-'+(text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'custom')+'-'+[size.width,size.height,size.thickness].join('x')+'mm.stl'
        root.append(link)
        link.click()
        link.remove()
        setTimeout(()=>URL.revokeObjectURL(url),60000)
        status.textContent='STL ready. Import in millimetres and print flat, lettering up.'
      } catch(error) {
        status.textContent=error instanceof RangeError ? error.message : 'Could not build this STL. Try simpler lettering or reload the page.'
      } finally {
        download.disabled=false
      }
    }
    power.onclick = ()=>setPower(!on)
    let pitch, yaw, gesture, moved
    function rotate(x=37,y=-13) {
      pitch = Math.max(-72,Math.min(72,x))
      yaw = y
      // Keep the corners inside the stage as the long axis swings towards the camera.
      const side = Math.abs(Math.sin(yaw*Math.PI/180))
      const vertical = side*Math.abs(Math.sin(pitch*Math.PI/180))
      const scale = Math.min(1, (view.clientHeight-88)/(plate.offsetHeight + plate.offsetWidth*vertical*1.32 + plate.offsetWidth*size.thickness/size.width))
      plate.style.transform = 'scale3d('+[scale,scale,scale].join(',')+') rotateX('+pitch+'deg) rotateY('+yaw+'deg)'
      face.style.setProperty('--angle',145+yaw+'deg')
    }
    $('.reset').onclick = ()=>rotate()
    view.onpointerdown = e=>{
      if (!e.isPrimary || e.button!==0) return
      moved = false
      gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,pitch,yaw}
      view.setPointerCapture(e.pointerId)
    }
    view.onpointermove = e=>{
      if (gesture?.id!==e.pointerId) return
      const dx = e.clientX-gesture.x, dy = e.clientY-gesture.y
      if (Math.hypot(dx,dy)>5) moved = true
      if (moved) rotate(gesture.pitch-dy*.4,gesture.yaw+dx*.5)
    }
    view.onlostpointercapture = ()=>{gesture=null}
    view.onclick = e=>{if (!moved || e.detail===0) setPower(!on)}
    view.onkeydown = e=>{
      const arrows = {ArrowUp:[8,0],ArrowDown:[-8,0],ArrowLeft:[0,-10],ArrowRight:[0,10]}
      if (e.key===' ' || e.key==='Enter') {
        e.preventDefault()
        if (!e.repeat) setPower(!on)
      } else if (arrows[e.key]) {
        e.preventDefault()
        rotate(pitch+arrows[e.key][0],yaw+arrows[e.key][1])
      }
    }
    rotate()
    colour('#b286ff')
    setPower(true)
    new ResizeObserver(fit).observe(view)
    document.fonts.ready.then(fit)
  }
}
customElements.define('fa-nameplate',Nameplate)
