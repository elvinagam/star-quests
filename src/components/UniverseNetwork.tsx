"use client";

import { Sparkles, Stars } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import SpaceWorld from "./worlds/SpaceWorld";
import OtherWorld, {type OtherWorldId} from "./worlds/OtherWorlds";

export type WorldId = "space" | "ocean" | "city" | "invent";

const worlds: {
  id: WorldId;
  center: [number, number, number];
  radius: number;
  ground: string;
  glow: string;
  accent: string;
}[] = [
  { id: "space", center: [-4.4, 1.45, -2], radius: 1.28, ground: "#554b98", glow: "#c5a2ff", accent: "#f0e0ff" },
  { id: "ocean", center: [4.5, 1.35, -2.6], radius: 1.19, ground: "#17758b", glow: "#67e3d8", accent: "#a8fff2" },
  { id: "city", center: [4.15, -2.45, -2.3], radius: 1.19, ground: "#856e52", glow: "#ffd38c", accent: "#ffe3ad" },
  { id: "invent", center: [-4.05, -2.5, -2.1], radius: 1.28, ground: "#99547e", glow: "#ff9dcc", accent: "#fff0c5" },
];

const routes: {from:WorldId; to:WorldId; week:number; color:string}[] = [
  {from:"space",to:"ocean",week:3,color:"#b6afff"},
  {from:"ocean",to:"city",week:6,color:"#71f2e1"},
  {from:"city",to:"invent",week:9,color:"#ffc882"},
  {from:"invent",to:"space",week:12,color:"#ffb8dc"},
];

const positionOf=(id:WorldId)=>new THREE.Vector3(...worlds.find(w=>w.id===id)!.center);
const stageOf=(id:WorldId,week:number)=>{
  const base={space:0,ocean:3,city:6,invent:9}[id];
  return Math.max(0,Math.min(3,week-base));
};

function Connection({from,to,week,previewWeek,color,reducedMotion}:{
  from:WorldId;to:WorldId;week:number;previewWeek:number;color:string;reducedMotion:boolean;
}){
  const full=previewWeek>=week;
  const growth=useRef(full?1:0);
  const beads=useRef<(THREE.Mesh|null)[]>([]);
  const curve=useMemo(()=>{
    const a=positionOf(from),b=positionOf(to);
    a.z+=.35;b.z+=.35;
    const mid=a.clone().add(b).multiplyScalar(.5);
    mid.z+=1.15;
    mid.y+=.17;
    return new THREE.CatmullRomCurve3([a,mid,b]);
  },[from,to]);
  const positions=useMemo(()=>Array.from({length:35},(_,i)=>curve.getPoint(i/34)),[curve]);
  useFrame(({clock},dt)=>{
    const target=full?1:0;
    growth.current=reducedMotion?target:THREE.MathUtils.damp(growth.current,target,1.45,dt);
    beads.current.forEach((mesh,i)=>{
      if(!mesh)return;
      const material=mesh.material as THREE.MeshBasicMaterial;
      const index=i/34;
      const active=growth.current>=index;
      const tinySpark=active?(.7+.3*Math.sin(clock.elapsedTime*3.4-i*.36)):0;
      material.opacity=active?(reducedMotion?.9:.62+tinySpark*.35):((i%4===0)?.14:.025);
      mesh.scale.setScalar(active?1+.17*tinySpark:.52);
    });
  });
  return <group>
    {positions.map((p,i)=><mesh
      key={i} position={p.toArray()} ref={el=>{beads.current[i]=el;}}>
      <sphereGeometry args={[.067,9,7]}/>
      <meshBasicMaterial color={color} transparent opacity={full?.85:.07} depthWrite={false}/>
    </mesh>)}
  </group>;
}

/**
 * The film's star-map response is a signal, not a completed pathway.
 * It lasts for the final handoff and must never imply mentor-verified progress.
 */
function CinematicSignal({visible,reducedMotion}:{visible:boolean;reducedMotion:boolean}){
 const node=useRef<THREE.Group>(null);
 const halo=useRef<THREE.Mesh>(null);
 const pts=useMemo(()=>{
  const points=[
   new THREE.Vector3(.05,-.13,-1.6),
   new THREE.Vector3(-1.5,.55,-1.15),
   new THREE.Vector3(-3,1.2,-1.4),
   new THREE.Vector3(-4.35,1.45,-1.95)
  ];
  const curve=new THREE.CatmullRomCurve3(points);
  return Array.from({length:25},(_,i)=>curve.getPoint(i/24));
 },[]);
 useFrame(({clock})=>{
  if(!node.current)return;
  node.current.visible=visible;
  if(!visible)return;
  if(halo.current&&!reducedMotion)halo.current.rotation.z=clock.elapsedTime*.12;
 });
 return <group ref={node} visible={visible}>
  <mesh ref={halo} position={[0,-.13,-1.6]} rotation={[0,0,.5]}>
   <torusGeometry args={[.39,.025,8,60]}/>
   <meshBasicMaterial color="#eed3ae" transparent opacity={.7} depthWrite={false}/>
  </mesh>
  {pts.map((point,i)=><mesh key={i} position={point.toArray()} scale={1-(i/25)*.45}>
   <sphereGeometry args={[.047,8,8]}/>
   <meshBasicMaterial color="#f5d9a4" transparent opacity={i%3===0?.86:.4} depthWrite={false}/>
  </mesh>)}
  <pointLight position={[0,-.13,-1.5]} color="#e8c893" intensity={3.5} distance={3.2}/>
 </group>;
}

function GrowthWorld({id,previewWeek,selected,onSelect,reducedMotion}:{
  id:WorldId;previewWeek:number;selected:boolean;onSelect:(id:WorldId)=>void;reducedMotion:boolean;
}){
  const world=worlds.find(w=>w.id===id)!;
  const stage=stageOf(id,previewWeek);
  const group=useRef<THREE.Group>(null);
  const [hover,setHover]=useState(false);
  useFrame(({clock},dt)=>{
    if(!group.current)return;
    const slowDrift=reducedMotion?0:Math.sin(clock.elapsedTime*.42+worlds.indexOf(world)*1.2)*.066;
    group.current.position.y=world.center[1]+slowDrift;
    const desired=selected||hover?1.06:1;
    const scale=THREE.MathUtils.damp(group.current.scale.x,desired,3.5,dt);
    group.current.scale.setScalar(scale);
  });
  return <group ref={group} position={world.center}>
    <group onClick={e=>{e.stopPropagation();onSelect(id)}}
      onPointerOver={e=>{e.stopPropagation();setHover(true);document.body.style.cursor="pointer"}}
      onPointerOut={()=>{setHover(false);document.body.style.cursor="auto"}}>
      {id==="space"?<SpaceWorld stage={stage} reducedMotion={reducedMotion}/>
         :<OtherWorld id={id as OtherWorldId} stage={stage} reducedMotion={reducedMotion}/>}
      <mesh position={[0,-.15,0]} renderOrder={-5}>
        <sphereGeometry args={[1.51,12,10]}/>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} color="#ffffff"/>
      </mesh>
    </group>
  </group>;
}

function BuilderHub({enabled,reducedMotion}:{enabled:boolean;reducedMotion:boolean}){
  const ref=useRef<THREE.Group>(null);
  useFrame((state,delta)=>{
    if(!ref.current)return;
    const goal=enabled?1:0;
    const scale=reducedMotion?goal:THREE.MathUtils.damp(ref.current.scale.x,goal,2.3,delta);
    ref.current.scale.setScalar(Math.max(.0001,scale));
    if(!reducedMotion)ref.current.rotation.y+=delta*.24;
  });
  return <group ref={ref} position={[0,-.15,-2.3]} scale={.0001}>
    <mesh><octahedronGeometry args={[.64,1]}/><meshStandardMaterial color="#ffe3b9" emissive="#f8c88a" emissiveIntensity={1.4} metalness={.35} roughness={.18}/></mesh>
    {[0,1,2].map(i=><mesh key={i} rotation={[i*.6,.3+i*.4,i*.7]}><torusGeometry args={[.92+i*.13,.024,8,80]}/><meshBasicMaterial color={i===0?"#fff0cd":"#b6e4ff"} transparent opacity={.8}/></mesh>)}
    <pointLight color="#ffc891" intensity={24} distance={6}/>
    <Sparkles count={32} scale={2.7} speed={reducedMotion?0:.3} size={3} color="#ffe0ac"/>
  </group>;
}

export default function UniverseNetwork({selected,onSelect,intro,previewWeek,reducedMotion,exploreView,station,cinematicStep}:{
  selected:WorldId|null;onSelect:(id:WorldId)=>void;intro:boolean;previewWeek:number;reducedMotion:boolean;exploreView:boolean;station:"observatory"|"landing"|"rover";cinematicStep:number;
}){
  const {camera}=useThree();
  const position=useMemo(()=>new THREE.Vector3(),[]);
  const lookAt=useRef(new THREE.Vector3(0,0,-2));
  useFrame((state,delta)=>{
    const t=state.clock.elapsedTime;
    const chosen=worlds.find(w=>w.id===selected);
    const space=worlds[0].center;
    // Independently authored cinematic viewpoints: no GPL project code copied.
    const shots={
      observatory:{offset:[-.66,1.15,3.25],focus:[-.37,.27,0]},
      landing:{offset:[2.35,.95,2.9],focus:[1.05,.17,.1]},
      rover:{offset:[2.15,.6,2.05],focus:[1.1,.08,.55]}
    } as const;
    if(intro){
      // Sequential, low-acceleration film shots following the canonical story bible.
      // Each shot reveals a real environment, never replacing the map with a video.
      const shots=[
        {pos:[0,.3,22],target:[0,0,-2.5]},
        {pos:[-4.3,2.8,10.2],target:[-4.4,1.25,-2]},
        {pos:[4.7,2.4,11.8],target:[4.5,1.3,-2.6]},
        {pos:[4.05,-1.5,12],target:[4.15,-2.45,-2.3]},
        {pos:[-3.85,-1.4,11.4],target:[-4.05,-2.5,-2.1]},
        {pos:[0,.1,18],target:[0,-.1,-2.5]}
      ];
      const shot=shots[Math.min(cinematicStep,shots.length-1)];
      position.set(...shot.pos as [number,number,number]);
      lookAt.current.lerp(new THREE.Vector3(...shot.target),Math.min(1,delta*(reducedMotion?9:.55)));
    }else if(exploreView&&selected==="space"){
      const shot=shots[station];
      position.set(space[0]+shot.offset[0],space[1]+shot.offset[1],space[2]+shot.offset[2]);
      const focus=new THREE.Vector3(space[0]+shot.focus[0],space[1]+shot.focus[1],space[2]+shot.focus[2]);
      lookAt.current.lerp(focus,Math.min(1,delta*(reducedMotion?8:2.2)));
    }else{
      const x=chosen?chosen.center[0]*.38:reducedMotion?0:Math.sin(t*.17)*.22;
      const y=chosen?chosen.center[1]*.3:0;
      position.set(x,y,intro?23:selected?11.8:16.7);
      const focus=chosen?new THREE.Vector3(chosen.center[0]*.3,chosen.center[1]*.23,-2):new THREE.Vector3(0,0,-2);
      lookAt.current.lerp(focus,Math.min(1,delta*2));
    }
    camera.position.lerp(position,Math.min(1,delta*(reducedMotion?8:intro?.55:exploreView?1.65:1.3)));
    camera.lookAt(lookAt.current);
  });
  return <>
    <color attach="background" args={["#06071a"]}/>
    <fog attach="fog" args={["#06071a",20,46]}/>
    <ambientLight intensity={.68}/>
    <directionalLight position={[-4,8,7]} intensity={3.4} color="#d8e6ff"/>
    <pointLight position={[0,0,3]} intensity={12} distance={23} color="#98b5e9"/>
    <Stars radius={70} depth={80} count={4800} factor={4} saturation={.35} fade speed={reducedMotion?0:.28}/>
    <Sparkles count={95} scale={[19,13,9]} size={1.8} speed={reducedMotion?0:.2} color="#cbc4ff" opacity={.55}/>
    <CinematicSignal visible={intro&&cinematicStep>=5} reducedMotion={reducedMotion}/>
    {routes.map(r=><Connection key={r.from} {...r} previewWeek={previewWeek} reducedMotion={reducedMotion}/>)}
    {worlds.map(w=><GrowthWorld key={w.id} id={w.id} previewWeek={previewWeek} selected={selected===w.id} onSelect={onSelect} reducedMotion={reducedMotion}/>)}
    <BuilderHub enabled={previewWeek===12} reducedMotion={reducedMotion}/>
    {previewWeek<12&&<mesh position={[0,-.15,-2.3]}>
      <octahedronGeometry args={[.22,0]}/>
      <meshBasicMaterial color="#b4a7d1" transparent opacity={.16}/>
    </mesh>}
  </>;
}
