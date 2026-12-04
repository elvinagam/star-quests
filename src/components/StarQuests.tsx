"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Stars, Sparkles, OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, Compass, Globe2, RotateCcw, SkipForward, Sparkles as SparkleIcon, Volume2, VolumeX, X } from "lucide-react";

type WorldId = "space" | "ocean" | "city" | "invent";
type Language = "en" | "az";
const worlds: {id:WorldId; icon:string; color:string; name:string; az:string; weeks:string; desc:string; descAz:string; position:[number,number,number]; scale:number}[] = [
  {id:"space",icon:"🚀",color:"#e1a5ff",name:"Space Explorers",az:"Kosmos Kəşfiyyatçıları",weeks:"01—03",desc:"Teach Robo · Explore gravity · Build a rover",descAz:"Robo-ya öyrət · Cazibəni kəşf et · Rover yarat",position:[-5.5,1.4,-1.6],scale:1.34},
  {id:"ocean",icon:"🌊",color:"#6fe9ef",name:"Ocean Explorers",az:"Okean Kəşfiyyatçıları",weeks:"04—06",desc:"Discover sea life · Test buoyancy · Protect oceans",descAz:"Dəniz canlıları · Üzmə qüvvəsi · Okeanı qoru",position:[5.0,2.15,-3.4],scale:1.2},
  {id:"city",icon:"🏙️",color:"#ffca89",name:"Future City",az:"Gələcəyin Şəhəri",weeks:"07—09",desc:"Understand energy · Design smarter cities",descAz:"Enerjini öyrən · Ağıllı şəhər dizayn et",position:[-3.6,-2.6,-3.2],scale:1.12},
  {id:"invent",icon:"🛠️",color:"#ff8eb6",name:"Young Innovators",az:"Gənc İxtiraçılar",weeks:"10—12",desc:"Follow your curiosity · Create something new",descAz:"Marağını izlə · Yeni bir şey yarat",position:[4.7,-2.5,-1.1],scale:1.26},
];
const missions = [
  {num:"01",title:"Train Robo",az:"Robo-ya öyrət",detail:"Can you teach Robo to recognize planets, stars and comets?",detailAz:"Robo-ya planetləri, ulduzları və kometləri tanımağı öyrədə bilərsən?",state:"ready"},
  {num:"02",title:"Gravity Playground",az:"Cazibə laboratoriyası",detail:"Experiment with gravity on Earth, the Moon and Mars.",detailAz:"Yer, Ay və Marsda cazibə qüvvəsini sına.",state:"ready"},
  {num:"03",title:"Build a Rover",az:"Rover düzəlt",detail:"Design a rover that can explore an unknown planet.",detailAz:"Naməlum planeti kəşf edə biləcək rover dizayn et.",state:"soon"},
];

function Planet({world,index,onSelect,active}: {world:typeof worlds[number];index:number;onSelect:(id:WorldId)=>void;active:boolean}) {
  const group = useRef<THREE.Group>(null);
  const sphere = useRef<THREE.Mesh>(null);
  const [hovered,setHovered] = useState(false);
  useFrame((state,delta)=>{
    if(group.current) {
      group.current.position.y=world.position[1]+Math.sin(state.clock.elapsedTime*.43+index*1.4)*.16;
      const target=hovered||active?1.1:1;
      group.current.scale.lerp(new THREE.Vector3(target,target,target),Math.min(1,delta*5));
    }
    if(sphere.current) sphere.current.rotation.y+=delta*(.06+index*.008);
  });
  const colors:{[key in WorldId]:string} = {space:"#7359d0",ocean:"#116d9e",city:"#e19556",invent:"#b6467e"};
  return <group ref={group} position={world.position}>
    <Float speed={1.1+index*.2} rotationIntensity={.13} floatIntensity={.15}>
      <mesh ref={sphere} onClick={(e)=>{e.stopPropagation();onSelect(world.id)}} onPointerOver={(e)=>{e.stopPropagation();setHovered(true);document.body.style.cursor="pointer"}} onPointerOut={()=>{setHovered(false);document.body.style.cursor="auto"}}>
        <sphereGeometry args={[world.scale,48,32]}/>
        <meshStandardMaterial color={colors[world.id]} roughness={.78} metalness={.05} emissive={colors[world.id]} emissiveIntensity={hovered?.2:.065}/>
      </mesh>
      {world.id==="space" && <>
        <mesh rotation={[.4,.2,.15]}>
          <torusGeometry args={[world.scale*1.45,.055,10,100]}/>
          <meshStandardMaterial color="#cfc0ff" emissive="#a47cfa" emissiveIntensity={.6} transparent opacity={.86}/>
        </mesh>
        <mesh position={[world.scale*.5,world.scale*.7,world.scale*.8]}><icosahedronGeometry args={[.18,0]}/><meshStandardMaterial color="#efe7ff" emissive="#ab98ff" emissiveIntensity={.8}/></mesh>
      </>}
      {world.id==="ocean" && <>
        <mesh rotation={[.25,0,.35]}><torusGeometry args={[world.scale*.95,.065,12,80]}/><meshStandardMaterial color="#6beedc" transparent opacity={.7}/></mesh>
        {[0,1,2].map(i=><mesh key={i} position={[Math.sin(i*2.5)*.7,Math.cos(i*2)*.55,world.scale*.7]}><sphereGeometry args={[.12+i*.035,10,10]}/><meshStandardMaterial color="#a2ffdf" transparent opacity={.8}/></mesh>)}
      </>}
      {world.id==="city" && Array.from({length:9},(_,i)=>{
        const angle=i*2.4, height=.22+(i%3)*.16;
        return <mesh key={i} position={[Math.cos(angle)*.65, world.scale*.83+height/2,Math.sin(angle)*.65]} rotation={[0,angle,0]}>
          <boxGeometry args={[.19,height,.2]}/><meshStandardMaterial color={i%2?"#f7d0a2":"#ffe7b8"} emissive="#d98b53" emissiveIntensity={.15}/>
        </mesh>
      })}
      {world.id==="invent" && <><mesh rotation={[.65,.2,.2]}><torusGeometry args={[world.scale*1.27,.035,8,96]}/><meshStandardMaterial color="#ffa3db" emissive="#f479bd" emissiveIntensity={.7}/></mesh><Sparkles count={35} scale={3} size={3} color="#ffb9d3" speed={.35}/></>}
      <mesh scale={1.1}><sphereGeometry args={[world.scale,32,24]}/><meshBasicMaterial color={world.color} transparent opacity={.035} side={THREE.BackSide}/></mesh>
    </Float>
  </group>;
}
function Universe({selected,onSelect,intro}: {selected:WorldId|null;onSelect:(id:WorldId)=>void;intro:boolean}) {
  const {camera}=useThree();
  const target=useMemo(()=>new THREE.Vector3(),[]);
  useFrame((state,delta)=>{
    const t=state.clock.elapsedTime;
    target.set(intro?0:selected?(worlds.find(w=>w.id===selected)?.position[0]??0)*.33:Math.sin(t*.13)*.25, intro?0:selected?(worlds.find(w=>w.id===selected)?.position[1]??0)*.16:0, intro?18:selected?12.5:15.4);
    camera.position.lerp(target,Math.min(1,delta*(intro?.55:1.7)));
    camera.lookAt(0,0,-1);
  });
  return <>
    <color attach="background" args={["#06071a"]}/>
    <fog attach="fog" args={["#06071a",15,32]}/>
    <ambientLight intensity={1.45}/>
    <pointLight position={[0,3,5]} intensity={45} color="#9c8aff" distance={22}/>
    <pointLight position={[3,-4,3]} intensity={33} color="#70d7ff" distance={19}/>
    <Stars radius={80} depth={80} count={4300} factor={4.5} saturation={.4} fade speed={.45}/>
    <Sparkles count={85} speed={.15} scale={[19,12,8]} size={1.8} color="#aeb9ff" opacity={.42}/>
    <mesh position={[0,0,-7]}>
      <sphereGeometry args={[1.16,48,48]}/>
      <meshBasicMaterial color="#ffe8bd"/>
    </mesh>
    <mesh position={[0,0,-7]}><sphereGeometry args={[1.67,48,48]}/><meshBasicMaterial color="#ffd5a1" transparent opacity={.12} depthWrite={false}/></mesh>
    <pointLight position={[0,0,-7]} intensity={85} distance={20} color="#ffcf8d"/>
    {worlds.map((world,index)=><Planet key={world.id} world={world} index={index} onSelect={onSelect} active={world.id===selected}/>)}
    <mesh position={[0,0,-7]} rotation={[.3,0,.08]}><torusGeometry args={[7.35,.008,3,140]}/><meshBasicMaterial color="#8679cf" transparent opacity={.28}/></mesh>
  </>;
}
class CanvasErrorBoundary extends (require("react").Component as typeof import("react").Component)<{children:React.ReactNode;fallback:React.ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function label(en:string,az:string,language:Language){return language==="az"?az:en;}
export default function StarQuests(){
  const [language,setLanguage]=useState<Language>("en");
  const [intro,setIntro]=useState(true);
  const [selected,setSelected]=useState<WorldId|null>(null);
  const [sound,setSound]=useState(false);
  const [hasWebGL,setHasWebGL]=useState(true);
  const [reducedMotion,setReducedMotion]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    try{const canvas=document.createElement("canvas");setHasWebGL(!!(canvas.getContext("webgl2")||canvas.getContext("webgl")));}catch{setHasWebGL(false)}
    if(media.matches) setIntro(false);
  },[]);
  useEffect(()=>{if(!intro)return;const timer=window.setTimeout(()=>setIntro(false),5500);return()=>window.clearTimeout(timer)},[intro]);
  const world=worlds.find(w=>w.id===selected);
  return <main className="app">
    <div className="scene" aria-hidden="true">
      {hasWebGL?<CanvasErrorBoundary fallback={<div className="scene-fallback"/>}>
        <Canvas camera={{position:[0,0,24],fov:52,near:.1,far:150}} dpr={[1,1.65]} gl={{antialias:true,powerPreference:"high-performance"}} fallback={<div className="scene-fallback"/>}>
          <Suspense fallback={null}><Universe selected={selected} intro={intro} onSelect={id=>{setIntro(false);setSelected(id)}}/></Suspense>
        </Canvas>
      </CanvasErrorBoundary>:<div className="scene-fallback"/>}
    </div>
    <div className="vignette" aria-hidden="true"/>
    <header className="topbar">
      <a className="brand" href="/" aria-label="Star Quests home" onClick={e=>{e.preventDefault();setIntro(true);setSelected(null)}}>
        <span className="brand-mark">✦</span><span><strong>ULDUZ</strong><small>DISCOVERY LAB</small></span>
      </a>
      <div className="top-actions">
        <span className="edition">THE DISCOVERY UNIVERSE <span className="edition-dot">✦</span> VOL. 01</span>
        <button className="utility" onClick={()=>setLanguage(v=>v==="en"?"az":"en")} aria-label="Switch language"><Globe2 size={15}/> {language.toUpperCase()}</button>
        <button className="utility icon-only" onClick={()=>setSound(v=>!v)} aria-label={sound?"Disable soundtrack":"Soundtrack not yet available"} title="Narration and soundtrack coming next">{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}</button>
      </div>
    </header>
    {intro?<section className="intro" aria-live="polite">
      <p className="eyebrow appear first">✧ {label("SOMEWHERE AMONG THE STARS","ULDUZLARIN ARASINDA",language)} ✧</p>
      <h1 className="intro-title appear second">{label("Every child carries","Hər uşağın içində",language)}<br/><em>{label("a universe.","bir kainat var.",language)}</em></h1>
      <p className="intro-desc appear third">{label("Four worlds. Twelve weeks. Infinite possibilities. Your adventure is about to begin.","Dörd dünya. On iki həftə. Sonsuz imkanlar. Macəran indi başlayır.",language)}</p>
      <button className="primary appear fourth" onClick={()=>setIntro(false)}>{label("Begin exploring","Kəşfə başla",language)} <ArrowRight size={17}/></button>
      <button className="skip" onClick={()=>setIntro(false)}><SkipForward size={13}/>{label("Skip intro","Keç",language)}</button>
    </section>:<>
      {!world?<section className="map-heading">
        <p className="eyebrow">✦ {label("WELCOME, EXPLORER","XOŞ GƏLDİN, KƏŞFİYYATÇI",language)}</p>
        <h1>{label("Choose your","Öz dünyanı",language)} <em>{label("world.","seç.",language)}</em></h1>
        <p>{label("Each world holds a new adventure. Every discovery reveals more of your potential.","Hər dünyada yeni macəra var. Hər kəşf potensialını üzə çıxarır.",language)}</p>
      </section>:null}
      <div className="world-nav" aria-label={label("Choose a quest world","Missiya dünyasını seç",language)}>
        {worlds.map((item,index)=><button className={"world-card "+(selected===item.id?"active":"")} style={{"--accent":item.color} as React.CSSProperties} key={item.id} onClick={()=>setSelected(item.id)}>
          <span className="world-symbol">{item.icon}</span>
          <span className="world-copy"><span className="world-index">{label("WORLD","DÜNYA",language)} 0{index+1} <span>·</span> {label("WEEKS","HƏFTƏ",language)} {item.weeks}</span><strong>{language==="az"?item.az:item.name}</strong><small>{language==="az"?item.descAz:item.desc}</small></span>
          <ArrowRight className="world-arrow" size={17}/>
        </button>)}
      </div>
      {world&&<div className="detail-scrim" onClick={()=>setSelected(null)}>
        <aside className="quest-panel" onClick={e=>e.stopPropagation()} aria-label={language==="az"?world.az:world.name}>
          <div className="panel-top"><button className="back" onClick={()=>setSelected(null)}><ArrowLeft size={16}/>{label("All worlds","Bütün dünyalar",language)}</button><button className="close" onClick={()=>setSelected(null)} aria-label="Close"><X size={19}/></button></div>
          <span className="quest-kicker">{world.icon} {label("WORLD","DÜNYA",language)} 0{worlds.indexOf(world)+1} <span>·</span> {label("WEEKS","HƏFTƏ",language)} {world.weeks}</span>
          <h2>{language==="az"?world.az:world.name}</h2>
          <p className="quest-description">{language==="az"?world.descAz:world.desc}</p>
          {world.id==="space"?<>
            <div className="mission-header"><span>{label("YOUR MISSIONS","SƏNİN MİSSİYALARIN",language)}</span><span>03 {label("CHALLENGES","TAPŞIRIQ",language)}</span></div>
            <div className="mission-list">{missions.map(m=><div className="mission" key={m.num}><span className="mission-num">{m.num}</span><div><strong>{language==="az"?m.az:m.title}</strong><p>{language==="az"?m.detailAz:m.detail}</p><small>{m.state==="soon"?label("COMING SOON","TEZLİKLƏ",language):label("READY TO EXPLORE","KƏŞFƏ HAZIRDIR",language)}</small></div></div>)}</div>
            <p className="panel-note">{label("Next: connect the real Train Robo and Gravity Playground activities to this adventure.","Növbəti addım: Train Robo və Cazibə laboratoriyasını bu macəraya qoşmaq.",language)}</p>
          </>:<>
            <div className="coming"><SparkleIcon size={27}/><strong>{label("A new adventure is forming","Yeni macəra hazırlanır",language)}</strong><p>{label("This world is part of the 12-week Discovery Quest. Its missions will unlock in the next development phase.","Bu dünya 12 həftəlik Kəşf proqramının bir hissəsidir. Missiyalar növbəti mərhələdə açılacaq.",language)}</p></div>
          </>}
        </aside>
      </div>}
    </>}
    <footer className="footer"><span>✦ {label("CURIOSITY IS YOUR SUPERPOWER","MARAQ SƏNİN SUPER GÜCÜNDÜR",language)}</span><button onClick={()=>{setIntro(true);setSelected(null)}}><RotateCcw size={13}/> {label("Replay intro","Yenidən izlə",language)}</button><span className="footer-right">ULDUZ · 2026</span></footer>
  </main>;
}
