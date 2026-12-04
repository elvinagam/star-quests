"use client";

import { CameraControls, Html, Sparkles, Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import LunarBaseWorld from "./worlds/LunarBaseWorld";

export type StationId = "overview" | "observatory" | "gravity" | "rover";
const viewpoints:Record<StationId,{camera:[number,number,number];target:[number,number,number]}> = {
  overview: {camera:[5.9,4.2,6.3],target:[0,-.05,0]},
  observatory: {camera:[-2.4,1.65,2.75],target:[-.42,.56,-.18]},
  gravity: {camera:[2.75,1.55,3.05],target:[.72,.33,-.64]},
  rover: {camera:[2.4,1.05,2.25],target:[1.12,.28,.65]}
};

function CameraDirector({station,reducedMotion}:{station:StationId;reducedMotion:boolean}){
 const ref=useRef<CameraControls>(null);
 useEffect(()=>{
  const shot=viewpoints[station]; const ctrl=ref.current;
  if(!ctrl)return;
  ctrl.smoothTime=reducedMotion?0:.95;
  ctrl.setLookAt(...shot.camera,...shot.target,!reducedMotion);
 },[station,reducedMotion]);
 return <CameraControls ref={ref} makeDefault minDistance={1.4} maxDistance={12}
   minPolarAngle={.2} maxPolarAngle={Math.PI*.7}
   truckSpeed={0} dollySpeed={.75} azimuthRotateSpeed={.55}
   polarRotateSpeed={.5} smoothTime={.95}/>;
}
function Hotspot({id,position,active,onChoose,label,reducedMotion}:{
 id:Exclude<StationId,"overview">;position:[number,number,number];active:boolean;
 onChoose:(s:StationId)=>void;label:string;reducedMotion:boolean;
}){
 const ring=useRef<THREE.Mesh>(null);
 useFrame(({clock})=>{
  if(ring.current&&!reducedMotion){
   const scale=1+Math.sin(clock.elapsedTime*1.9+position[0])*.12;
   ring.current.scale.setScalar(scale);
  }
 });
 return <group position={position}>
   <mesh ref={ring} rotation={[-Math.PI/2,0,0]} onClick={e=>{e.stopPropagation();onChoose(id)}} >
     <ringGeometry args={[.17,.22,32]}/>
     <meshBasicMaterial color={active?"#ffe5ae":"#80d5e5"} side={THREE.DoubleSide} transparent opacity={.88} depthTest={false}/>
   </mesh>
   <mesh position={[0,.11,0]} onClick={e=>{e.stopPropagation();onChoose(id)}}>
     <sphereGeometry args={[.065,12,12]}/>
     <meshBasicMaterial color={active?"#ffdfa4":"#b1e9f1"}/>
   </mesh>
   <Html center position={[0,.52,0]} distanceFactor={5} style={{pointerEvents:"auto",whiteSpace:"nowrap"}}>
     <button className={"expedition-marker "+(active?"active":"")} onClick={()=>onChoose(id)}>{label}</button>
   </Html>
 </group>;
}
export function ExpeditionScene({station,onChoose,awakened,reducedMotion,quality}:{
 station:StationId;onChoose:(s:StationId)=>void;awakened:number;reducedMotion:boolean;quality:"high"|"low";
}){
 return <Canvas shadows={quality==="high"} camera={{position:[5.9,4.2,6.3],fov:42,near:.1,far:120}}
  dpr={[1,quality==="high"?1.65:1]} gl={{antialias:true,powerPreference:"high-performance"}}
  onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.12;gl.shadowMap.enabled=quality==="high";gl.shadowMap.type=THREE.PCFSoftShadowMap;}}>
    <color attach="background" args={["#070e1b"]}/>
    <fog attach="fog" args={["#070e1b",12,32]}/>
    <ambientLight intensity={.66} color="#c1d8f0"/>
    <hemisphereLight intensity={1.25} color="#a9cbe3" groundColor="#322d39"/>
    <directionalLight position={[-6,9,5]} intensity={2.9} color="#d6e7ff" castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.0003}
      shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}/>
    <directionalLight position={[4,1,-5]} color="#6dacc3" intensity={1.65}/>
    <Stars radius={55} depth={70} count={4400} factor={3.8} fade saturation={.35} speed={reducedMotion?0:.12}/>
    <Sparkles count={70} scale={[16,11,15]} size={1.1} color="#b0d1ed" speed={reducedMotion?0:.16} opacity={.45}/>
    <Suspense fallback={null}>
      <LunarBaseWorld stage={awakened} reducedMotion={reducedMotion}/>
      <Hotspot id="observatory" position={[-.55,1.18,-.22]} active={station==="observatory"} onChoose={onChoose} label="Observatory" reducedMotion={reducedMotion}/>
      <Hotspot id="gravity" position={[.93,.52,-.67]} active={station==="gravity"} onChoose={onChoose} label="Gravity Lab" reducedMotion={reducedMotion}/>
      <Hotspot id="rover" position={[1.14,.32,.67]} active={station==="rover"} onChoose={onChoose} label="Rover Bay" reducedMotion={reducedMotion}/>
    </Suspense>
    <CameraDirector station={station} reducedMotion={reducedMotion}/>
  </Canvas>;
}

// Keep the WebGL failure isolated from the other learning UI.
import { Component } from "react";
class ReactBoundary<P extends {children:ReactNode;fallback:ReactNode}> extends Component<P,{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export class SceneBoundary extends ReactBoundary<{children:ReactNode;fallback:ReactNode}> {}
