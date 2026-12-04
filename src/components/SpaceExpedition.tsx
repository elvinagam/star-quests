"use client";

import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Compass, Crosshair, Eye, Globe2, RotateCcw, Sparkles, X } from "lucide-react";
import { ExpeditionScene, SceneBoundary, type StationId } from "./ExpeditionScene";

type Language = "en" | "az";
type Mission = Exclude<StationId,"overview">;
type MissionResult = {correct:boolean;explanation:string};
const learning:Record<Mission,{num:string;en:string;az:string;intro:string;introAz:string;objective:string;objectiveAz:string}> = {
 observatory:{num:"01",en:"Teach Robo",az:"Robo-ya öyrət",intro:"The observatory cannot understand what it sees. Help Robo identify the objects in its star map.",introAz:"Rəsədxana gördüklərini tanımır. Robo-ya ulduz xəritəsindəki obyektləri tanımağa kömək et.",objective:"Recognize patterns · Explain mistakes · Improve a model",objectiveAz:"Nümunələri tanı · Səhvləri izah et · Modeli təkmilləşdir"},
 gravity:{num:"02",en:"Gravity Lab",az:"Cazibə laboratoriyası",intro:"The research team needs to know how objects move on different worlds. Make a prediction, then test it.",introAz:"Tədqiqatçılar müxtəlif dünyalarda cismlərin necə hərəkət etdiyini öyrənmək istəyir. Əvvəl təxmin et, sonra sına.",objective:"Predict · Experiment · Compare evidence",objectiveAz:"Təxmin et · Sına · Nəticələri müqayisə et"},
 rover:{num:"03",en:"Build a Rover",az:"Rover qur",intro:"The next transmitter is across a field of rocks. Design a rover to reach it safely.",introAz:"Növbəti ötürücü qayalıq ərazinin o tərəfindədir. Oraya çata bilən rover dizayn et.",objective:"Design · Test · Iterate",objectiveAz:"Dizayn et · Sına · Təkmilləşdir"}
};

const spaceObjects=[
 {name:"Mars",kind:"planet",clue:"A rocky world travels around the Sun and reflects its light.",clueAz:"Qayalı bir dünya Günəş ətrafında fırlanır və onun işığını əks etdirir.",roboGuess:"star" as Kind,fact:"Mars orbits a star and does not produce its own light.",factAz:"Mars ulduzun ətrafında dövr edir və öz işığını yaratmır."},
 {name:"The Sun",kind:"star",clue:"This enormous object produces its own light and heat.",clueAz:"Bu nəhəng cisim öz işığını və istiliyini yaradır.",roboGuess:"star" as Kind,fact:"The Sun produces its own light and energy.",factAz:"Günəş öz işığını və enerjisini yaradan ulduzdur."},
 {name:"Halley's Comet",kind:"comet",clue:"Ice and dust travel in a long orbit; a tail can appear near the Sun.",clueAz:"Buz və toz uzun orbitdə hərəkət edir; Günəş yaxınlığında quyruq görünə bilər.",roboGuess:"planet" as Kind,fact:"A comet is mostly ice and dust; it can develop a tail near the Sun.",factAz:"Komet əsasən buz və tozdan ibarətdir; Günəşə yaxınlaşdıqda quyruğu görünə bilər."},
 {name:"Earth",kind:"planet",clue:"An ocean-covered world travels around our star.",clueAz:"Okeanlarla örtülü bir dünya ulduzumuzun ətrafında fırlanır.",roboGuess:"planet" as Kind,fact:"Earth is a planet that orbits the Sun.",factAz:"Yer Günəşin ətrafında dövr edən planetdir."},
 {name:"Sirius",kind:"star",clue:"This distant bright point creates the light we see.",clueAz:"Bu uzaq parlaq cisim gördüyümüz işığı özü yaradır.",roboGuess:"planet" as Kind,fact:"Sirius is a star that shines with its own light.",factAz:"Sirius öz işığı ilə parlayan ulduzdur."},
 {name:"Comet Encke",kind:"comet",clue:"A small icy body follows a repeating orbit and sheds dust near the Sun.",clueAz:"Kiçik buzlu cisim təkrarlanan orbitdə hərəkət edir və Günəş yaxınlığında toz buraxır.",roboGuess:"comet" as Kind,fact:"Comet Encke is a comet, not a planet, even though it orbits the Sun.",factAz:"Enke kometi Günəşin ətrafında dövr etsə də, planet deyil, kometdir."}
] as const;
type Kind="planet"|"star"|"comet";
const labels:Record<Kind,{en:string;az:string}>={planet:{en:"Planet",az:"Planet"},star:{en:"Star",az:"Ulduz"},comet:{en:"Comet",az:"Komet"}};

function RoboMission({language,onComplete}:{language:Language;onComplete:()=>void}){
 const [index,setIndex]=useState(0);const [response,setResponse]=useState<Kind|null>(null);const [correct,setCorrect]=useState(0);const [finished,setFinished]=useState(false);
 const question=spaceObjects[index];const ok=response===question.kind;
 const choose=(kind:Kind)=>{if(response!==null)return;setResponse(kind);if(kind===question.kind)setCorrect(c=>c+1)};
 const next=()=>{if(index===spaceObjects.length-1){setFinished(true);onComplete()}else{setIndex(n=>n+1);setResponse(null)}};
 if(finished)return <div className="mission-finish"><Sparkles size={32}/>
   <h3>{language==="en"?"Six observations, six chances to learn.":"Altı müşahidə, altı öyrənmə fürsəti."}</h3>
   <p>{language==="en"?`You labeled ${spaceObjects.length} observations, including tricky cases. Your first answers matched ${correct} of them. The evidence matters more than the score.`:`${spaceObjects.length} müşahidəyə etiket verdin. İlkin cavablarının ${correct}-i uyğun idi. Ən vacibi səbəbini başa düşməkdir.`}</p>
   <button className="secondary-quest" onClick={()=>{setIndex(0);setCorrect(0);setResponse(null);setFinished(false)}}>{language==="en"?"Try different choices":"Başqa seçimlərlə sına"} <RotateCcw size={15}/></button>
 </div>;
 return <>
  <div className="quest-progress"><span>{language==="en"?"ROBO'S OBSERVATION LOG":"ROBO-NUN MÜŞAHİDƏ JURNALI"}</span><span>{index+1} / {spaceObjects.length}</span></div>
  <div className="robo-readout"><span className="robo-readout-icon">◉</span><span>{language==="en"?"ROBO'S FIRST GUESS":"ROBO-NUN İLK TƏXMİNİ"} <strong>{language==="en"?labels[question.roboGuess].en:labels[question.roboGuess].az}</strong></span></div>
  <div className="classification-card"><span className="classification-glyph">✧</span><strong>{question.name}</strong><p className="observation-clue">{language==="en"?question.clue:question.clueAz}</p><small>{language==="en"?"Is Robo right? Which label fits the evidence?":"Robo haqlıdır? Hansı etiket dəlilə uyğundur?"}</small></div>
  <div className="answer-grid">{(["planet","star","comet"] as Kind[]).map(kind=><button key={kind} disabled={response!==null} className={response===kind?(ok?"right":"wrong"):""} onClick={()=>choose(kind)}>{language==="en"?labels[kind].en:labels[kind].az}</button>)}</div>
  {response!==null&&<div className={"answer-feedback "+(ok?"right":"wrong")}><strong>{ok?(language==="en"?"Good observation.":"Yaxşı müşahidədir."):(language==="en"?"Let's revise the label using the evidence.":"Dəlilə əsaslanaraq etiketi düzəldək.")}</strong><p>{language==="en"?question.fact:question.factAz}</p>
     <small className="robo-practice-note">{language==="en"?"This adds a labeled example to Robo's practice notebook. No real AI model is trained in this exercise.":"Bu, Robo-nun məşq dəftərinə etiketli nümunə əlavə edir. Bu məşqdə real AI modeli öyrədilmir."}</small>
     <button onClick={next}>{index===spaceObjects.length-1?(language==="en"?"Reflect on the mission":"Missiya barədə düşün"):(language==="en"?"Next observation":"Növbəti müşahidə")} <ArrowRight size={14}/></button></div>}
 </>;
}
function GravityMission({language,onComplete}:{language:Language;onComplete:()=>void}){
 const [prediction,setPrediction]=useState<string|null>(null);const [tested,setTested]=useState(false);const [height,setHeight]=useState(8);
 const planets=[{id:"Earth",g:9.81,az:"Yer"},{id:"Mars",g:3.71,az:"Mars"},{id:"Moon",g:1.62,az:"Ay"}];
 const times=planets.map(p=>({...p,time:Math.sqrt(2*height/p.g)}));
 return <>
  <div className="quest-progress"><span>{language==="en"?"INVESTIGATION":"TƏDQİQAT"}</span><span>02 / 03</span></div>
  <p className="mission-question">{language==="en"?"Where would the same ball reach the ground first?":"Eyni top hansı dünyada yerə daha tez düşər?"}</p>
  <div className="answer-grid">{planets.map(p=><button key={p.id} className={prediction===p.id?"selected":""} onClick={()=>{setPrediction(p.id);setTested(false)}}>{language==="en"?p.id:p.az}</button>)}</div>
  <div className="height-control"><label htmlFor="drop-height">{language==="en"?"Drop height":"Düşmə hündürlüyü"}: <strong>{height} m</strong></label><input id="drop-height" type="range" min="3" max="15" value={height} onChange={e=>{setHeight(Number(e.target.value));setTested(false)}}/></div>
  <button disabled={!prediction} className="primary-quest" onClick={()=>setTested(true)}>{language==="en"?"Run the experiment":"Təcrübəni başlat"} <ArrowRight size={16}/></button>
  {tested&&<div className="gravity-result">
   <p>{language==="en"?"Approximate fall time without air resistance:":"Hava müqaviməti olmadan təxmini düşmə müddəti:"}</p>
   {times.map(p=><div className="gravity-line" key={p.id}><span>{language==="en"?p.id:p.az}</span><div><i style={{width:`${(p.time/Math.max(...times.map(x=>x.time)))*100}%`}}/></div><strong>{p.time.toFixed(2)} s</strong></div>)}
   <p className="science-note">{language==="en"?"Earth wins because its gravitational acceleration is greatest. This simplified experiment ignores air resistance.":"Yer kürəsində cazibə təcili daha böyük olduğundan top daha tez düşür. Bu sadələşdirilmiş model hava müqavimətini nəzərə almır."}</p><button className="journal-next" onClick={onComplete}>{language==="en"?"Record your discovery":"Kəşfi gündəliyə yaz"} <ArrowRight size={16}/></button>
  </div>}
 </>;
}
function RoverMission({language,onComplete}:{language:Language;onComplete:()=>void}){
 const [wheels,setWheels]=useState<"smooth"|"rugged">("smooth");
 const [clearance,setClearance]=useState<"low"|"high">("low");
 const [tested,setTested]=useState(false);
 const success=wheels==="rugged"&&clearance==="high";
 return <>
  <div className="quest-progress"><span>{language==="en"?"ENGINEERING DESIGN":"MÜHƏNDİSLİK DİZAYNI"}</span><span>03 / 03</span></div>
  <div className="rover-illustration"><span>◉</span><div className="rover-schematic"><span>{wheels==="rugged"?"⚙":"◉"}</span><strong>ULDUZ · R-01</strong><span>{wheels==="rugged"?"⚙":"◉"}</span></div><small>{language==="en"?"ROCKY TERRAIN · 18° SLOPE · OBSTACLES":"QAYALIQ ƏRAZİ · 18° YAMAC · MANEƏLƏR"}</small></div>
  <label className="design-label">{language==="en"?"Wheel choice":"Təkər seçimi"}</label>
  <div className="design-options"><button className={wheels==="smooth"?"selected":""} onClick={()=>{setWheels("smooth");setTested(false)}}>{language==="en"?"Smooth wheels":"Hamar təkərlər"}</button><button className={wheels==="rugged"?"selected":""} onClick={()=>{setWheels("rugged");setTested(false)}}>{language==="en"?"Rugged tires":"Qabarıq təkərlər"}</button></div>
  <label className="design-label">{language==="en"?"Ground clearance":"Yerdən hündürlük"}</label>
  <div className="design-options"><button className={clearance==="low"?"selected":""} onClick={()=>{setClearance("low");setTested(false)}}>{language==="en"?"Low profile":"Alçaq"}</button><button className={clearance==="high"?"selected":""} onClick={()=>{setClearance("high");setTested(false)}}>{language==="en"?"High clearance":"Yüksək"}</button></div>
  <button className="primary-quest" onClick={()=>setTested(true)}>{language==="en"?"Test the rover":"Roveri sına"} <ArrowRight size={16}/></button>
  {tested&&<div className={"answer-feedback "+(success?"right":"wrong")}>
    <strong>{success?(language==="en"?"The rover crossed successfully!":"Rover yolu uğurla keçdi!"):(language==="en"?"Not quite. Improve your design.":"Hələ alınmadı. Dizaynı təkmilləşdir.")}</strong>
    <p>{success?(language==="en"?"Rugged tires offer better grip, and high clearance helps over rocks. In a real test we'd also examine stability, traction and energy use.":"Qabarıq təkərlər daha yaxşı tutuş, yüksək gövdə isə qayaların üzərindən keçməyə imkan verir."):(language==="en"?"This rocky route needs better tire traction and enough clearance to pass over obstacles. Try a revision.":"Qayalıq yolda güclü tutuş və maneələri aşmaq üçün hündür gövdə lazımdır. Yenidən sına.")}</p>
    {success&&<button className="journal-next" onClick={onComplete}>{language==="en"?"Record your discovery":"Kəşfi gündəliyə yaz"} <ArrowRight size={16}/></button>}
  </div>}
 </>;
}

const journalChoices:Record<Mission,{en:string[];az:string[];impactEn:string;impactAz:string;next:StationId}>={
 observatory:{
  en:["I noticed a pattern.","I changed my mind after evidence.","I want to learn how AI makes mistakes."],
  az:["Bir nümunə gördüm.","Dəlildən sonra fikrimi dəyişdim.","AI-ın niyə səhv etdiyini öyrənmək istəyirəm."],
  impactEn:"The observatory lens begins to glow. One small signal is awake.",
  impactAz:"Rəsədxananın linzası işıldayır. Kiçik bir siqnal oyanıb.",next:"gravity"
 },
 gravity:{
  en:["My prediction surprised me.","I compared results across worlds.","I'd like to test something different."],
  az:["Nəticə məni təəccübləndirdi.","Dünyaların nəticələrini müqayisə etdim.","Başqa bir şeyi sınamaq istəyirəm."],
  impactEn:"The orbital instruments stir. The outpost has another clue.",
  impactAz:"Orbital cihazlar hərəkətə gəlir. Stansiyada yeni bir ipucu var.",next:"rover"
 },
 rover:{
  en:["I improved my first idea.","I considered the obstacles.","I want to build a physical prototype."],
  az:["İlk fikrimi təkmilləşdirdim.","Maneələri nəzərə aldım.","Həqiqi bir prototip qurmaq istəyirəm."],
  impactEn:"The rover responds. A faint line points toward the Ocean. The class can explore that connection together.",
  impactAz:"Rover hərəkətə gəlir. İncə bir işıq yolu Okeana işarə edir. Sinif bu əlaqəni birlikdə kəşf edə bilər.",next:"overview"
 }
};
export default function SpaceExpedition(){
 const [language,setLanguage]=useState<Language>("en");
 const [station,setStation]=useState<StationId>("overview");
 const [mission,setMission]=useState<Mission|null>(null);
 const [completed,setCompleted]=useState<Mission[]>([]);
 const [journalMission,setJournalMission]=useState<Mission|null>(null);
 const [storyReveal,setStoryReveal]=useState<Mission|null>(null);
 const [reducedMotion,setReducedMotion]=useState(false);
 const [quality,setQuality]=useState<"high"|"low">("high");
 const [canRender,setCanRender]=useState(true);
 const stage=completed.length;
 const isAz=language==="az";
 useEffect(()=>{
   setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
   try{const c=document.createElement("canvas");setCanRender(Boolean(c.getContext("webgl2")||c.getContext("webgl")));}catch{setCanRender(false)}
 },[]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.key==="Escape"){if(mission)setMission(null);else setStation("overview")}
   if(e.key==="1")setStation("observatory");
   if(e.key==="2")setStation("gravity");
   if(e.key==="3")setStation("rover");
  };
  window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
 },[mission,journalMission,storyReveal]);
 const choose=(s:StationId)=>{setStation(s);setMission(null);setStoryReveal(null)};
 const finish=(id:Mission)=>{if(!completed.includes(id))setJournalMission(id)};
 const commitJournal=()=>{
   if(!journalMission)return;
   const id=journalMission;
   setCompleted(prev=>prev.includes(id)?prev:[...prev,id]);
   setJournalMission(null);setMission(null);setStation(journalChoices[id].next);setStoryReveal(id);
 };
 const headerLabel=mission?learning[mission][isAz?"az":"en"]:station==="overview"?(isAz?"Kosmos kəşfiyyatçıları":"Space Explorers"):learning[station][isAz?"az":"en"];
 return <main className="expedition">
  <div className="expedition-scene">
   {canRender?<SceneBoundary fallback={<div className="expedition-fallback"/>}>
    <Suspense fallback={<div className="expedition-fallback"/>}>
     <ExpeditionScene station={station} onChoose={choose} awakened={stage} reducedMotion={reducedMotion} quality={quality}/>
    </Suspense>
   </SceneBoundary>:<div className="expedition-fallback"/>}
  </div>
  <div className="expedition-vignette" aria-hidden="true"/>
  <header className="expedition-topbar">
   <a href="/" className="expedition-brand"><span>✦</span><div><strong>ULDUZ</strong><small>DISCOVERY LAB</small></div></a>
   <div className="expedition-top-actions"><span className="expedition-tag">{isAz?"DÜNYA 01 · KOSMOS":"WORLD 01 · SPACE"}</span><button onClick={()=>setLanguage(v=>v==="en"?"az":"en")}><Globe2 size={15}/>{language.toUpperCase()}</button><button onClick={()=>setQuality(v=>v==="high"?"low":"high")}>{quality==="high"?(isAz?"Keyfiyyət: Yüksək":"Quality: High"):(isAz?"Keyfiyyət: Aşağı":"Quality: Low")}</button></div>
  </header>
  {station==="overview"&&!mission?<section className="expedition-hero">
   <p className="expedition-eyebrow">{isAz?"ULDUZ · KƏŞF DÜNYASI":"ULDUZ · THE DISCOVERY UNIVERSE"}</p>
   <h1>{isAz?"Naməlumu":"Into the"}<br/><em>{isAz?"kəşf et.":"unknown."}</em></h1>
   <p>{isAz?"Ulduzların arasında səssiz bir tədqiqat stansiyası var. Robo ilk siqnalı eşidib. Sən nəyi kəşf edəcəksən?":"A silent research outpost waits among the stars. Robo has detected a faint signal. What will you discover first?"}</p>
   <button className="expedition-primary" onClick={()=>choose("observatory")}>{isAz?"Rəsədxanaya yaxınlaş":"Approach the observatory"} <ArrowRight size={17}/></button>
  </section>:!mission?<div className="expedition-location">
    <span>{isAz?"KƏŞF MƏNTƏQƏSİ":"EXPLORATION POINT"} 0{station==="observatory"?1:station==="gravity"?2:3}</span>
    <h2>{headerLabel}</h2>
    <p>{learning[station as Mission][isAz?"introAz":"intro"]}</p>
    <button className="expedition-primary" onClick={()=>setMission(station as Mission)}>{isAz?"Missiyaya başla":"Begin mission"} <ChevronRight size={16}/></button>
  </div>:null}
  <nav className="expedition-navigation" aria-label="Explore locations">
   {([{id:"overview",en:"Overview",az:"Ümumi baxış",icon:"✧"},
      {id:"observatory",en:"Observatory",az:"Rəsədxana",icon:"◉"},
      {id:"gravity",en:"Gravity Lab",az:"Cazibə",icon:"◌"},
      {id:"rover",en:"Rover Bay",az:"Rover",icon:"⌁"}] as const).map(n=><button key={n.id} onClick={()=>choose(n.id)} className={station===n.id?"selected":""}><span className="nav-symbol">{n.icon}</span><span>{isAz?n.az:n.en}</span>{n.id!=="overview"&&completed.includes(n.id)&&<Check size={12}/>}</button>)}
  </nav>
  <div className="expedition-bottom"><span>{isAz?"Sürüklə: fırlat · Siçan çarxı: yaxınlaş · 1–3: məntəqələr":"Drag to orbit · Scroll/pinch to zoom · 1–3 for locations"}</span><span>{completed.length} / 3 {isAz?"məşq kəşfi":"practice discoveries"} · {isAz?"Mentor təsdiqi ayrıca aparılır":"Mentor confirmation happens separately"}</span></div>
  {storyReveal&&!mission&&<div className="story-reveal" role="status">
     <div><span className="story-reveal-kicker">✧ {isAz?"DÜNYA CANLANIR":"THE WORLD RESPONDS"}</span><p>{journalChoices[storyReveal][isAz?"impactAz":"impactEn"]}</p><button onClick={()=>setStoryReveal(null)}>{isAz?"Kəşfə davam et":"Continue exploring"} <ChevronRight size={15}/></button></div>
   </div>}
  {journalMission&&<div className="journal-backdrop" role="dialog" aria-modal="true" aria-label={isAz?"Kəşf gündəliyi":"Discovery journal"}>
    <div className="journal-dialog">
      <span className="journal-eyebrow">✦ {isAz?"KƏŞF GÜNDƏLİYİ":"DISCOVERY JOURNAL"} · {learning[journalMission].num}</span>
      <h2>{isAz?"Nə diqqətini çəkdi?":"What did you notice?"}</h2>
      <p>{isAz?"Hər kəşf fərqli başlaya bilər. Sənə ən uyğun fikri seç. Bu, qiymət deyil.":"Different explorers notice different things. Choose what rings true for you. This isn't a grade."}</p>
      <div className="journal-choices">{journalChoices[journalMission][isAz?"az":"en"].map((choice,i)=><button key={i} onClick={commitJournal}><span>0{i+1}</span>{choice}<ArrowRight size={15}/></button>)}</div>
      <button className="journal-later" onClick={()=>setJournalMission(null)}>{isAz?"Düşünmək üçün daha çox vaxt":"I want more time to think"}</button>
    </div>
   </div>}
  {mission&&<div className="expedition-panel-layer" onMouseDown={e=>{if(e.target===e.currentTarget)setMission(null)}}>
   <aside className="expedition-panel" aria-label={headerLabel}>
     <div className="panel-close-row"><span>{isAz?"KƏŞF MISSİYASI":"DISCOVERY MISSION"} · {learning[mission].num}</span><button onClick={()=>setMission(null)} aria-label="Close mission"><X size={20}/></button></div>
     <h2>{headerLabel}</h2>
     <p className="mission-intro">{learning[mission][isAz?"introAz":"intro"]}</p>
     {mission==="observatory"?<RoboMission language={language} onComplete={()=>finish("observatory")}/>:mission==="gravity"?<GravityMission language={language} onComplete={()=>finish("gravity")}/>:<RoverMission language={language} onComplete={()=>finish("rover")}/>}
     <p className="mission-objective"><Crosshair size={13}/>{learning[mission][isAz?"objectiveAz":"objective"]}</p>
     {completed.includes(mission)&&<div className="complete-lesson"><Check size={15}/>{isAz?"Kəşf tamamlandı":"Discovery completed"}</div>}
   </aside>
  </div>}
 </main>;
}
