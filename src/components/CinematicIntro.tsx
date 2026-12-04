"use client";

import { ArrowRight, ChevronRight, FastForward, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

type Language="en"|"az";
type Beat={
  eyebrow:{en:string;az:string};
  title:{en:string;az:string};
  description:{en:string;az:string};
  speaker?:"robo";
};
export const cinematicBeats:Beat[]=[
 {eyebrow:{en:"A ULDUZ ORIGINAL ADVENTURE",az:"ULDUZ MACƏRASI"},title:{en:"Once, they grew together.",az:"Bir vaxtlar birlikdə böyüyürdülər."},description:{en:"Beyond the stars, four extraordinary worlds shared their discoveries.",az:"Ulduzların o tərəfində dörd qeyri-adi dünya kəşflərini bir-biri ilə bölüşürdü."}},
 {eyebrow:{en:"CHAPTER 01 · THE SILENCE",az:"FƏSİL 01 · SÜKUT"},title:{en:"Then the paths grew quiet.",az:"Sonra yollar səssizləşdi."},description:{en:"The observatory kept searching. But its messages no longer reached the others.",az:"Rəsədxana araşdırmağa davam etdi. Lakin xəbərləri artıq digər dünyalara çatmırdı."}},
 {eyebrow:{en:"CHAPTER 02 · THE DISTANCE",az:"FƏSİL 02 · MƏSAFƏ"},title:{en:"Each world had something to share.",az:"Hər dünyanın paylaşacaq bir kəşfi vardı."},description:{en:"The ocean held hidden life. The city imagined tomorrow. The workshop waited for a new idea.",az:"Okeanda gizli həyat vardı. Şəhər sabahı xəyal edirdi. Emalatxana yeni ideya gözləyirdi."}},
 {eyebrow:{en:"CHAPTER 03 · A SIGNAL",az:"FƏSİL 03 · BİR SİQNAL"},title:{en:"Someone has been looking for you.",az:"Kimsə səni axtarırdı."},description:{en:"There you are! I'm Robo. The worlds used to help each other grow. But their paths have gone quiet.",az:"Axır ki, gəldin! Mən Robo-yam. Dünyalar bir-birinin böyüməsinə kömək edirdi. Amma yolları indi səssizdir."},speaker:"robo"},
 {eyebrow:{en:"THE DISCOVERY NETWORK",az:"KƏŞF ŞƏBƏKƏSİ"},title:{en:"Every explorer notices something different.",az:"Hər kəşfiyyatçı fərqli şeylər görür."},description:{en:"Some of us notice patterns. Others imagine, build, tell stories, or ask better questions. We need all of them.",az:"Kimimiz nümunələri görür, kimimiz xəyal edir, yaradır, hekayə danışır və sual verir. Hamısına ehtiyacımız var."},speaker:"robo"},
 {eyebrow:{en:"YOUR JOURNEY BEGINS",az:"SƏNİN MACƏRAN BAŞLAYIR"},title:{en:"What do you see first?",az:"Sən ilk nəyi görürsən?"},description:{en:"The first signal is coming from the Space Observatory. Your curiosity might be exactly what these worlds need.",az:"İlk siqnal Kosmos Rəsədxanasından gəlir. Bəlkə bu dünyaların məhz sənin marağına ehtiyacı var."},speaker:"robo"}
];
export default function CinematicIntro({
 language,step,setStep,onFinish,onEnterSpace,reducedMotion,sound,onToggleSound,onToggleLanguage
}:{
 language:Language;step:number;setStep:(s:number)=>void;onFinish:()=>void;onEnterSpace:()=>void;
 reducedMotion:boolean;sound:boolean;onToggleSound:()=>void;onToggleLanguage:()=>void
}){
 const [playing,setPlaying]=useState(!reducedMotion);
 const last=step===cinematicBeats.length-1;
 useEffect(()=>{if(reducedMotion)setPlaying(false)},[reducedMotion]);
 useEffect(()=>{
  if(!playing||last)return;
  const id=window.setTimeout(()=>setStep(Math.min(step+1,cinematicBeats.length-1)),step===0?7800:step===3?9200:7200);
  return()=>window.clearTimeout(id);
 },[playing,last,step,setStep]);
 useEffect(()=>{
  const key=(event:KeyboardEvent)=>{
   if(event.key==="Escape"){onFinish();return}
   if(event.key==="ArrowRight"){setPlaying(false);setStep(Math.min(step+1,cinematicBeats.length-1))}
   if(event.key==="ArrowLeft"){setPlaying(false);setStep(Math.max(0,step-1))}
  };
  window.addEventListener("keydown",key);
  return()=>window.removeEventListener("keydown",key);
 },[step,setStep,onFinish]);
 const beat=cinematicBeats[step];
 const t=(en:string,az:string)=>language==="en"?en:az;
 return <section className="cinema" aria-label={t("The story so far","İndiyə qədərki hekayə")}>
  <div className="cinema-letterbox-top" aria-hidden="true"/>
  <div className="cinema-letterbox-bottom" aria-hidden="true"/>
  <div className="cinema-controls">
   <span className="cinema-studio">✦ ULDUZ <span> / </span> DISCOVERY LAB</span>
   <div className="cinema-control-actions">
    <button type="button" onClick={onToggleLanguage} aria-label={t("Change language","Dili dəyiş")}>{language.toUpperCase()}</button>
    <button type="button" onClick={onToggleSound} aria-label={sound?t("Mute atmosphere","Səsi bağla"):t("Enable atmosphere","Səsi aç")} title={t("Optional original atmospheric sound","Könüllü atmosfer səsi")}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}</button>
    <button type="button" onClick={onFinish}>{t("Skip story","Hekayəni keç")} <FastForward size={14}/></button>
   </div>
  </div>
  <div className="cinema-text-rail" key={step}>
   <p className="cinema-eyebrow"><span className="cinema-spark">✧</span> {beat.eyebrow[language]}</p>
   {beat.speaker&&<div className="cinema-robo"><span className="cinema-robo-eye" aria-hidden="true">◉</span> ROBO <span className="cinema-robo-status">{t("SIGNAL FOUND","SİQNAL TAPILDI")}</span></div>}
   <h1>{beat.title[language]}</h1>
   <p className="cinema-subtitle">{beat.description[language]}</p>
   {step===4&&<button className="cinema-star-chart" onClick={()=>{setPlaying(false);setStep(5)}}>
      <span className="cinema-star-chart-orbit" aria-hidden="true">✧</span>
      <span><strong>{t("Touch the old star map","Köhnə ulduz xəritəsinə toxun")}</strong><small>{t("A faint path is answering you","Zəif işıq yolu sənə cavab verir")}</small></span>
      <ArrowRight size={18}/>
   </button>}
   {last&&<div className="cinema-decision">
      <button className="cinema-begin" onClick={onEnterSpace}>{t("Follow the first signal","İlk siqnalı izlə")} <ArrowRight size={18}/></button>
      <button className="cinema-secondary" onClick={onFinish}>{t("Explore all four worlds","Dörd dünyanı kəşf et")} <ChevronRight size={16}/></button>
   </div>}
  </div>
  <div className="cinema-bottom-ui">
    <div className="cinema-progress" role="group" aria-label={t("Story chapters","Hekayənin hissələri")}>
       {cinematicBeats.map((_,index)=><button key={index} className={index===step?"active":index<step?"seen":""} aria-label={t("Go to chapter ","Hissəyə keç ")+(index+1)} onClick={()=>{setPlaying(false);setStep(index)}}><span/></button>)}
    </div>
    <div className="cinema-progress-label"><span>{String(step+1).padStart(2,"0")} <em>/</em> {String(cinematicBeats.length).padStart(2,"0")}</span><button onClick={()=>setPlaying(v=>!v)} disabled={last||reducedMotion}>{playing?t("Pause sequence","Dayandır"):t("Play sequence","Davam et")}</button></div>
  </div>
  <div className="cinema-subtitles-note" aria-live="polite">{t("Subtitled · No audio required · Esc to skip","Subtitrlərlə · Səs vacib deyil · Esc ilə keç")}</div>
 </section>;
}
