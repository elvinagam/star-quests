"use client";

import { Canvas } from "@react-three/fiber";
import { Component, Suspense, useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ArrowLeft, ArrowRight, Globe2, RotateCcw, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import UniverseNetwork from "./UniverseNetwork";

type WorldId = "space" | "ocean" | "city" | "invent";
type Language = "en" | "az";
const worlds: {id:WorldId; icon:string; color:string; name:string; az:string; weeks:string; desc:string; descAz:string; position:[number,number,number]; scale:number}[] = [
  {id:"space",icon:"🚀",color:"#e1a5ff",name:"Space Explorers",az:"Kosmos Kəşfiyyatçıları",weeks:"01—03",desc:"Teach Robo · Explore gravity · Build a rover",descAz:"Robo-ya öyrət · Cazibəni kəşf et · Rover yarat",position:[-5.5,1.4,-1.6],scale:1.34},
  {id:"ocean",icon:"🌊",color:"#6fe9ef",name:"Ocean Explorers",az:"Okean Kəşfiyyatçıları",weeks:"04—06",desc:"Discover sea life · Test buoyancy · Protect oceans",descAz:"Dəniz canlıları · Üzmə qüvvəsi · Okeanı qoru",position:[5.0,2.15,-3.4],scale:1.2},
  {id:"city",icon:"🏙️",color:"#ffca89",name:"Future City",az:"Gələcəyin Şəhəri",weeks:"07—09",desc:"Understand energy · Design smarter cities",descAz:"Enerjini öyrən · Ağıllı şəhər dizayn et",position:[-3.6,-2.6,-3.2],scale:1.12},
  {id:"invent",icon:"🛠️",color:"#ff8eb6",name:"Young Innovators",az:"Gənc İxtiraçılar",weeks:"10—12",desc:"Follow your curiosity · Create something new",descAz:"Marağını izlə · Yeni bir şey yarat",position:[4.7,-2.5,-1.1],scale:1.26},
];
const worldMissions: Record<WorldId,{en:string;az:string;detail:string;detailAz:string}[]> = {
  space:[
    {en:"Teach Robo",az:"Robo-ya öyrət",detail:"Help Robo tell planets, stars and comets apart.",detailAz:"Robo-ya planetləri, ulduzları və kometləri ayırmağı öyrət."},
    {en:"Gravity Playground",az:"Cazibə laboratoriyası",detail:"Compare gravity on Earth, Moon and Mars.",detailAz:"Yer, Ay və Marsda cazibəni müqayisə et."},
    {en:"Build a Rover",az:"Rover düzəlt",detail:"Design and test a vehicle for a new planet.",detailAz:"Yeni planet üçün nəqliyyat vasitəsi qur və sına."}
  ],
  ocean:[
    {en:"Life or Debris?",az:"Canlı, yoxsa tullantı?",detail:"Teach an AI to distinguish sea creatures and litter.",detailAz:"AI-a dəniz canlılarını və tullantıları ayırmağı öyrət."},
    {en:"Into the Deep",az:"Dərinliklərə doğru",detail:"Experiment with floating, sinking and water pressure.",detailAz:"Üzmə, batma və su təzyiqini sına."},
    {en:"Ocean Helper",az:"Okeanın köməkçisi",detail:"Invent a thoughtful underwater or cleanup tool.",detailAz:"Su altı və ya təmizlik üçün faydalı vasitə yarat."}
  ],
  city:[
    {en:"What Does the City See?",az:"Şəhər nə görür?",detail:"Train AI to notice objects and tricky cases.",detailAz:"AI-a şəhərdəki obyektləri tanıt."},
    {en:"Energy and Signals",az:"Enerji və siqnallar",detail:"Explore sensors, energy and cause-and-effect.",detailAz:"Sensorları, enerjini və səbəb-nəticəni kəşf et."},
    {en:"Smart Traffic",az:"Ağıllı nəqliyyat",detail:"Improve a traffic system that works for everyone.",detailAz:"Hamı üçün daha yaxşı yol sistemi yarat."}
  ],
  invent:[
    {en:"Choose a Curiosity",az:"Marağını seç",detail:"Pick a meaningful question to explore.",detailAz:"Araşdırmaq istədiyin sualı seç."},
    {en:"Make and Improve",az:"Yarat və təkmilləşdir",detail:"Build, create, get feedback and revise.",detailAz:"Qur, yarat, rəy al və təkmilləşdir."},
    {en:"Share the Discovery",az:"Kəşfini paylaş",detail:"Show your ideas and reconnect all four worlds.",detailAz:"Fikirlərini paylaş və dörd dünyanı birləşdir."}
  ]
};

class CanvasErrorBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function label(en:string,az:string,language:Language){return language==="az"?az:en;}
export default function StarQuests(){
  const [language,setLanguage]=useState<Language>("en");
  const [intro,setIntro]=useState(true);
  const [selected,setSelected]=useState<WorldId|null>(null);
  const [previewWeek,setPreviewWeek]=useState(0);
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
        <Canvas shadows camera={{position:[0,0,24],fov:52,near:.1,far:150}} dpr={[1,1.65]} gl={{antialias:true,powerPreference:"high-performance"}} fallback={<div className="scene-fallback"/>}>
          <Suspense fallback={null}><UniverseNetwork selected={selected} intro={intro} previewWeek={previewWeek} reducedMotion={reducedMotion} onSelect={id=>{setIntro(false);setSelected(id)}}/></Suspense>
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
        <h1>{label("Explore the","Dünyaları",language)} <em>{label("universe.","kəşf et.",language)}</em></h1>
        <p>{label("Four worlds are waiting to grow. Explore, create, and watch new pathways connect them.","Dörd dünya sənin kəşflərinlə canlanır. Yeni yolların necə yarandığını izlə.",language)}</p>
      </section>:null}
      <section className="progress-preview" aria-label={label("Story progression preview","Hekayənin inkişafına baxış",language)}>
        <div className="preview-head">
          <div><span className="preview-kicker">✧ {label("STORY PREVIEW · NOT SAVED","HEKAYƏ SINAĞI · YADDA SAXLANMIR",language)}</span><strong>{previewWeek===0?label("Four worlds, waiting to awaken","Dörd dünya oyanmağı gözləyir",language):previewWeek===12?label("The Discovery Network is complete","Kəşf şəbəkəsi tamamlandı",language):label("Watch the universe grow","Kainatın necə böyüdüyünü izlə",language)}</strong></div>
          <span className="week-count">{label("WEEK","HƏFTƏ",language)} <b>{String(previewWeek).padStart(2,"0")}</b> / 12</span>
        </div>
        <input className="preview-range" type="range" min="0" max="12" step="1" value={previewWeek} onChange={e=>setPreviewWeek(Number(e.target.value))} aria-label={label("Preview weeks 0 through 12","0-dan 12-yə qədər həftələri sına",language)}/>
        <div className="preview-milestones">
          {[{v:0,en:"Start",az:"Başlanğıc"},{v:3,en:"Sky",az:"Səma"},{v:6,en:"Flow",az:"Axın"},{v:9,en:"Pulse",az:"Nəbz"},{v:12,en:"Creation",az:"Yaradılış"}].map(m=><button key={m.v} className={previewWeek>=m.v?"passed":""} onClick={()=>setPreviewWeek(m.v)}><span className="milestone-dot"/><span>{language==="az"?m.az:m.en}</span></button>)}
        </div>
        <div className="preview-foot"><span>{label("Drag or choose a milestone to see the worlds transform.","Dünyaların dəyişməsini görmək üçün həftəni dəyiş.",language)}</span><button onClick={()=>setPreviewWeek(0)}>{label("Reset","Sıfırla",language)}</button></div>
      </section>
      <div className="world-nav" aria-label={label("Choose a quest world","Missiya dünyasını seç",language)}>
        {worlds.map((item,index)=><button className={"world-card "+(selected===item.id?"active":"")} style={{"--accent":item.color} as CSSProperties} key={item.id} onClick={()=>setSelected(item.id)}>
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
          <div className="world-stage"><span>{label("WORLD AWAKENING","DÜNYANIN OYANIŞI",language)}</span><strong>{Math.max(0,Math.min(3,previewWeek-({space:0,ocean:3,city:6,invent:9}[world.id])))}/3</strong></div>
          <div className="stage-meter"><span style={{width:(Math.max(0,Math.min(3,previewWeek-({space:0,ocean:3,city:6,invent:9}[world.id])))/3*100)+"%",background:world.color}}/></div>
          <div className="mission-header"><span>{label("THREE DISCOVERIES","ÜÇ KƏŞF",language)}</span><span>{label("STORY OUTLINE","HEKAYƏ PLANI",language)}</span></div>
          <div className="mission-list">{worldMissions[world.id].map((mission,i)=>{
            const missionWeek=({space:0,ocean:3,city:6,invent:9}[world.id])+i+1;
            return <div className="mission" key={missionWeek}>
              <span className="mission-num">{String(missionWeek).padStart(2,"0")}</span>
              <div><strong>{language==="az"?mission.az:mission.en}</strong><p>{language==="az"?mission.detailAz:mission.detail}</p>
                <small>{previewWeek>=missionWeek?label("WORLD TRANSFORMED · PREVIEW","DÜNYA DƏYİŞDİ · SINAQ",language):label("FUTURE QUEST · PLANNED","GƏLƏCƏK MİSSİYA · PLAN",language)}</small>
              </div>
            </div>;
          })}</div>
          <p className="panel-note">{label("This is a visual story preview. Actual student completion is not being tracked yet.","Bu, hekayənin vizual sınağıdır. Şagirdlərin real irəliləyişi hələ qeydə alınmır.",language)}</p>
        </aside>
      </div>}
    </>}
    <footer className="footer"><span>✦ {label("CURIOSITY IS YOUR SUPERPOWER","MARAQ SƏNİN SUPER GÜCÜNDÜR",language)}</span><button onClick={()=>{setIntro(true);setSelected(null)}}><RotateCcw size={13}/> {label("Replay intro","Yenidən izlə",language)}</button><span className="footer-right">ULDUZ · 2026</span></footer>
  </main>;
}
