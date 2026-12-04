"use client";

import { Float, Sparkles, Stars } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import SpaceWorld from "./worlds/SpaceWorld";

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

function GrowthWorld({id,previewWeek,selected,onSelect,reducedMotion}:{
  id:WorldId;previewWeek:number;selected:boolean;onSelect:(id:WorldId)=>void;reducedMotion:boolean;
}){
  const world=worlds.find(w=>w.id===id)!;
  const stage=stageOf(id,previewWeek);
  const group=useRef<THREE.Group>(null);
  const orb=useRef<THREE.Mesh>(null);
  const [hover,setHover]=useState(false);
  useFrame(({clock},dt)=>{
    if(!group.current)return;
    const time=clock.elapsedTime;
    group.current.position.y=world.center[1]+(reducedMotion?0:Math.sin(time*.6+worlds.indexOf(world))*.095);
    const scl=selected||hover?1.075:1;
    const eased=THREE.MathUtils.damp(group.current.scale.x,scl,4.5,dt);
    group.current.scale.setScalar(eased);
    if(orb.current&&!reducedMotion)orb.current.rotation.y+=dt*.08;
  });
  const pct=stage/3;
  const top=world.radius*.83;
  if(id==="space") return <group ref={group} position={world.center}>
    <group onClick={e=>{e.stopPropagation();onSelect(id)}}
      onPointerOver={e=>{e.stopPropagation();setHover(true);document.body.style.cursor="pointer"}}
      onPointerOut={()=>{setHover(false);document.body.style.cursor="auto"}}>
      <SpaceWorld stage={stage} reducedMotion={reducedMotion}/>
      <mesh visible={false}><sphereGeometry args={[1.9,12,12]}/><meshBasicMaterial transparent opacity={0}/></mesh>
    </group>
  </group>;
  return <group ref={group} position={world.center}>
    <Float speed={reducedMotion?0:.9} rotationIntensity={reducedMotion?0:.03} floatIntensity={0}>
      <mesh ref={orb} onClick={e=>{e.stopPropagation();onSelect(id)}}
        onPointerOver={e=>{e.stopPropagation();setHover(true);document.body.style.cursor="pointer"}}
        onPointerOut={()=>{setHover(false);document.body.style.cursor="auto"}}>
        <icosahedronGeometry args={[world.radius,4]}/>
        <meshStandardMaterial color={world.ground} roughness={.8} metalness={.12}
          emissive={world.glow} emissiveIntensity={.045+pct*.21}/>
      </mesh>
      <mesh scale={1.11}>
        <sphereGeometry args={[world.radius,32,24]}/>
        <meshBasicMaterial color={world.glow} transparent opacity={.035+pct*.035} side={THREE.BackSide} depthWrite={false}/>
      </mesh>
      <mesh rotation={[0,0,.15]} position={[0,top,0]}>
        <cylinderGeometry args={[.88,.99,.14,36]}/>
        <meshStandardMaterial color={world.accent} roughness={.9} emissive={world.glow} emissiveIntensity={.07+pct*.13}/>
      </mesh>
      {id==="ocean"&&<>
        <group position={[0,top+.15,0]}>
          <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.72,.08,9,50]}/><meshStandardMaterial color="#60d7d6" emissive="#2a9ca7" emissiveIntensity={.18+stage*.23}/></mesh>
          {Array.from({length:8},(_,i)=>{
            const a=i*Math.PI/4;
            const h=.2+(i%3)*.15;
            return <mesh key={i} position={[Math.cos(a)*.55,h/2,Math.sin(a)*.55]}>
              <coneGeometry args={[.085,h,6]}/>
              <meshStandardMaterial color={i%2?"#ffadad":"#91f1c8"} emissive="#87ffda" emissiveIntensity={stage>=1?.42:.04}/>
            </mesh>;
          })}
          {stage>=2&&Array.from({length:5},(_,i)=><mesh key={i} position={[Math.sin(i*2)*.7,.2+i*.05,Math.cos(i*2)*.6]}><sphereGeometry args={[.075,10,8]}/><meshStandardMaterial color="#bffff1" emissive="#a2f7ea" emissiveIntensity={.55}/></mesh>)}
          {stage>=3&&<mesh position={[0,.52,0]} rotation={[0,0,.2]}><capsuleGeometry args={[.17,.33,6,12]}/><meshStandardMaterial color="#ffdfa9" metalness={.15}/></mesh>}
        </group>
      </>}
      {id==="city"&&<group position={[0,top,0]}>
        {Array.from({length:12},(_,i)=>{
          const a=i*2.4;const h=.2+(i%4)*.14+(stage>=1?.11:0);
          return <mesh key={i} position={[Math.cos(a)*.62,h/2,Math.sin(a)*.62]}>
            <boxGeometry args={[.17,h,.19]}/>
            <meshStandardMaterial color={i%3===0?"#a9d6b1":"#f4d2a1"} emissive={world.glow} emissiveIntensity={stage>=2?.55:.04}/>
          </mesh>;
        })}
        {stage>=2&&<mesh position={[0,.15,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.48,.045,8,60]}/><meshBasicMaterial color="#baffc2"/></mesh>}
        {stage>=3&&<mesh position={[0,.47,.15]}><sphereGeometry args={[.11,10,10]}/><meshBasicMaterial color="#ffecae"/></mesh>}
      </group>}
      {id==="invent"&&<group position={[0,top,0]}>
        <mesh position={[0,.3,0]}><boxGeometry args={[.8,.58,.65]}/><meshStandardMaterial color="#f5a9c5" roughness={.75} emissive={world.glow} emissiveIntensity={.06+stage*.19}/></mesh>
        <mesh position={[0,.67,0]} rotation={[0,0,Math.PI/4]}><boxGeometry args={[.66,.66,.66]}/><meshStandardMaterial color="#e9c5ff" metalness={.15}/></mesh>
        {stage>=1&&<mesh position={[-.53,.28,.45]} rotation={[0,0,.4]}><cylinderGeometry args={[.06,.13,.42,8]}/><meshStandardMaterial color="#ffedbd"/></mesh>}
        {stage>=2&&<mesh position={[.46,.56,.47]}><octahedronGeometry args={[.21,0]}/><meshStandardMaterial color="#aeffdf" emissive="#92f8db" emissiveIntensity={.65}/></mesh>}
        {stage>=3&&<Sparkles count={28} speed={reducedMotion?0:.4} scale={2.4} size={2.5} color="#ffb8d7"/>}
      </group>}
    </Float>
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
    {routes.map(r=><Connection key={r.from} {...r} previewWeek={previewWeek} reducedMotion={reducedMotion}/>)}
    {worlds.map(w=><GrowthWorld key={w.id} id={w.id} previewWeek={previewWeek} selected={selected===w.id} onSelect={onSelect} reducedMotion={reducedMotion}/>)}
    <BuilderHub enabled={previewWeek===12} reducedMotion={reducedMotion}/>
    {previewWeek<12&&<mesh position={[0,-.15,-2.3]}>
      <octahedronGeometry args={[.22,0]}/>
      <meshBasicMaterial color="#b4a7d1" transparent opacity={.16}/>
    </mesh>}
  </>;
}
