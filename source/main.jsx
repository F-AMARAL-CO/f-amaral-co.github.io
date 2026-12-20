import './maker-lab.js'
import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight, ArrowRight, ArrowUp, ArrowDown, Menu, X, CodeXml, Layers, Box, Plus} from 'lucide-react'
import './style.css'

const email = 'hello@famaral.co.uk'
const services = [
  [Layers,'Product design','We turn early ideas into wireframes, clickable prototypes and interfaces that people can navigate easily.'],
  [CodeXml,'Web development','We build responsive websites and web applications, from a first landing page to a platform your team uses every day.'],
  [Box,'Creative technology','We use motion, 3D and interactive graphics to show how a product works and let visitors explore it for themselves.']
]
const steps = [
  ['Discover','We start with a conversation about who the product is for, what they need to do and where they get stuck. Together we choose one problem to solve first.'],
  ['Prototype','We map the key journey and build a working prototype. You can try it, share it with users and refine the design with us before development starts.'],
  ['Build and launch','We develop the product, test it across devices and help you launch. After release, we review feedback with you and plan the next changes.']
]
function Brand(){
  return <a className="brand" href="#home"><img width="50" src="./mark.svg" alt=""/>F. AMARAL <span>&amp;</span> CO.</a>
}
function Header(){
  const [open,setOpen]=useState(false)
  return <header onKeyDown={e=>e.key==='Escape' && setOpen(false)} onClick={e=>e.target.closest('a') && setOpen(false)}>
    <Brand/>
    <nav id="navigation" className={open?'open':''}>{['Services','Lab','Approach','About'].map(label=><a key={label} href={'#'+label.toLowerCase()}>{label}</a>)}</nav>
    <a className="talk" href="#contact">Let’s talk <ArrowUpRight size={17}/></a>
    <button aria-label="Toggle menu" aria-controls="navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </header>
}
function Wave(){
  return <svg className="wave" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="line"><stop stopColor="#7943ff"/><stop offset=".23" stopColor="#be77ff"/><stop offset=".46" stopColor="#22d3ee"/><stop offset=".62" stopColor="#747aff"/><stop offset=".8" stopColor="#bb60ff"/><stop offset="1" stopColor="#518aff"/></linearGradient></defs>
    {Array.from({length:44},(_,i)=>{
      const t=i/43
      return <path key={i} d={`M-15 ${55+t*87} C240 ${215-t*120} 335 ${178+t*50} 548 ${128+t*9} S807 ${95+t*120} 1010 ${138+t*17} S1300 ${32+t*123} 1450 ${27+t*63}`} fill="none" stroke="url(#line)" strokeWidth=".85" opacity={.73-.57*t}/>
    })}
  </svg>
}
function App(){
  React.useLayoutEffect(()=>{
    if (location.hash === "#lab") document.getElementById("lab")?.scrollIntoView({behavior:"instant"})
  },[])
  return <>
    <div id="home"><Header/>
      <div className="intro">
        <div className="kicker">Technology <i/> Design <i/> Innovation</div>
        <h1>Building<br/>What’s <em>Next.</em></h1>
        <p>We’re a creative technology studio designing and building digital products that matter.</p>
        <div className="actions"><a href="#contact" className="primary">Start a project <ArrowUpRight size={20}/></a>
        <a href="#services">Our services <ArrowDown size={18}/></a></div>
      </div>
      <Wave/>
    </div>
    <main>
      <section id="services"><small>Services</small><h2>What we do</h2>
        <div className="grid">{services.map(([Icon,title,description])=><article key={title}><Icon size={34} strokeWidth={1.5}/><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>
      <section id="lab"><small>Maker Lab</small><h2>Cyber nameplate</h2><fa-nameplate></fa-nameplate></section>
      <section id="approach" className="split"><div><small>Approach</small><h2>How we work</h2></div>
        <div>{steps.map(([title,desc],i)=><details key={title} open={i===0}><summary><span>0{i+1}</span>{title}<Plus/></summary><p>{desc}</p></details>)}</div>
      </section>
      <section id="about" className="split"><div><small>About</small><h2>F. Amaral &amp; Co.</h2></div>
        <p>We’re a creative technology studio bringing design and engineering together. We work directly with founders and teams, helping them take an idea from a rough sketch to a digital product people can use.</p>
      </section>
      <section id="contact"><small>Contact</small><h2>What are you building?</h2><a href={'mailto:'+email}>{email} <ArrowRight/></a></section>
    </main>
    <footer><Brand/><a href="#home">Back to top <ArrowUp size={16}/></a></footer>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)

