"use client";

import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// First production art-direction slice: modular architectural forms and a sculpted asteroid.
// It is intentionally independent of quiz/progress persistence.
type Props={stage:number;reducedMotion:boolean};

function RockGeometry({radius=1.75}:{radius?:number}){
 const geometry=useMemo(()=>{
  const g=new THREE.CylinderGeometry(radius*1.12,radius*.35,1.7,13,7);
  const pos=g.attributes.position as THREE.BufferAttribute;
  const v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    const a=Math.atan2(v.z,v.x);
    const noise=Math.sin(a*7.2+v.y*2.5)*.13+Math.cos(a*13.1-v.y*3.1)*.07;
    const rim=(v.y>.7)?1:Math.max(.12,1+(v.y+.85)*.14);
    v.x=(v.x+Math.cos(a)*noise)*rim;
    v.z=(v.z+Math.sin(a)*noise)*rim;
    v.y+=Math.sin(v.x*5+v.z*3.5)*.047+Math.cos(v.z*7-v.x*2)*.04;
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  g.computeVertexNormals();return g;
 },[radius]);
 return <mesh geometry={geometry} position={[0,-.8,0]} castShadow receiveShadow>
   <meshStandardMaterial color="#363d49" roughness={.92} metalness={.06} flatShading/>
 </mesh>;
}

function Antenna({position,active}:{position:[number,number,number];active:boolean}){
 const rotor=useRef<THREE.Group>(null);
 useFrame((state,dt)=>{if(rotor.current)rotor.current.rotation.y+=dt*(active?.34:.045)});
 return <group position={position}>
   <mesh position={[0,.18,0]} castShadow><cylinderGeometry args={[.07,.12,.36,10]}/><meshStandardMaterial color="#87909a" metalness={.72} roughness={.34}/></mesh>
   <group ref={rotor} position={[0,.39,0]} rotation={[.1,0,-.15]}>
     <mesh rotation={[Math.PI/2,0,0]}><coneGeometry args={[.26,.15,20,1,true]}/><meshStandardMaterial color="#a4adbb" metalness={.74} roughness={.32} side={THREE.DoubleSide}/></mesh>
     <mesh position={[0,.14,0]}><sphereGeometry args={[.04,8,8]}/><meshBasicMaterial color={active?"#8beaff":"#5a6474"}/></mesh>
   </group>
 </group>;
}

function SolarArray({position,active}:{position:[number,number,number];active:boolean}){
 return <group position={position} rotation={[.1,-.3,-.22]}>
   <mesh position={[0,.13,0]}><cylinderGeometry args={[.04,.065,.27,8]}/><meshStandardMaterial color="#afb4b8" metalness={.7}/></mesh>
   <mesh position={[0,.26,0]} rotation={[-.17,0,0]} castShadow>
     <boxGeometry args={[.97,.026,.45]}/>
     <meshStandardMaterial color="#17283c" metalness={.79} roughness={.19} emissive={active?"#3d8bbb":"#071522"} emissiveIntensity={active?.26:.08}/>
   </mesh>
   {[-.36,-.12,.12,.36].map(x=><mesh key={x} position={[x,.285,0]}><boxGeometry args={[.012,.008,.44]}/><meshBasicMaterial color="#849cac"/></mesh>)}
   <mesh position={[0,.285,0]}><boxGeometry args={[.93,.006,.012]}/><meshBasicMaterial color="#8199a6"/></mesh>
 </group>;
}

function Observatory({stage}:{stage:number}){
 const dish=useRef<THREE.Group>(null);
 useFrame(({clock},dt)=>{if(dish.current&&stage>0)dish.current.rotation.y+=dt*.13});
 return <group position={[-.35,.12,-.1]}>
   <mesh castShadow position={[0,.3,0]}><cylinderGeometry args={[.58,.71,.6,32]}/><meshStandardMaterial color="#798692" metalness={.7} roughness={.28}/></mesh>
   <mesh position={[0,.56,0]}><cylinderGeometry args={[.62,.62,.08,32]}/><meshStandardMaterial color="#d5d7d2" metalness={.55} roughness={.33}/></mesh>
   <mesh castShadow position={[0,.58,0]}><sphereGeometry args={[.5,32,20,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#253c4c" metalness={.66} roughness={.22} emissive="#407e98" emissiveIntensity={stage>0?.39:.07}/></mesh>
   {Array.from({length:9},(_,i)=><mesh key={i} position={[Math.sin(i*Math.PI*2/9)*.52,.62,Math.cos(i*Math.PI*2/9)*.52]}><boxGeometry args={[.035,.12,.035]}/><meshStandardMaterial color="#c1c2bd" metalness={.6}/></mesh>)}
   <group ref={dish} position={[.02,1.07,.06]}>
     <mesh position={[0,.12,0]} rotation={[-.47,0,0]} castShadow><cylinderGeometry args={[.09,.12,.38,12]}/><meshStandardMaterial color="#aab3b7" metalness={.8}/></mesh>
     <mesh rotation={[1.05,0,0]} position={[0,.34,-.12]}><cylinderGeometry args={[.43,.17,.12,32,1,true]}/><meshStandardMaterial side={THREE.DoubleSide} color="#b2bfc7" metalness={.76} roughness={.24}/></mesh>
     <mesh position={[0,.52,-.19]}><sphereGeometry args={[.09,12,12]}/><meshBasicMaterial color={stage>0?"#b6faff":"#56666a"}/></mesh>
   </group>
   {Array.from({length:12},(_,i)=>{
     const a=i*Math.PI*2/12;return <mesh key={i} position={[Math.sin(a)*.62,.32,Math.cos(a)*.62]} rotation={[0,a,0]}>
       <boxGeometry args={[.13,.065,.025]}/>
       <meshBasicMaterial color={stage>0?"#73dcff":"#4c6171"}/>
     </mesh>;
   })}
 </group>;
}

function LandingPad({stage}:{stage:number}){
 const beacon=useRef<THREE.Group>(null);
 useFrame((state,dt)=>{if(beacon.current)beacon.current.rotation.y+=dt*(stage>1?.7:.1)});
 return <group position={[1,.06,.18]}>
   <mesh castShadow receiveShadow position={[0,.075,0]}><cylinderGeometry args={[.7,.76,.15,36]}/><meshStandardMaterial color="#4e5f6b" metalness={.48} roughness={.65}/></mesh>
   <mesh position={[0,.157,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.53,.59,40]}/><meshBasicMaterial color={stage>=2?"#8ce8ff":"#627a8a"} side={THREE.DoubleSide}/></mesh>
   {[0,1,2,3].map(i=><mesh key={i} position={[Math.sin(i*Math.PI/2)*.58,.16,Math.cos(i*Math.PI/2)*.58]}>
      <boxGeometry args={[.08,.02,.08]}/><meshBasicMaterial color={stage>=2?"#ffc990":"#71848c"}/>
   </mesh>)}
   <group ref={beacon} position={[0,.45,0]}>
     <mesh><cylinderGeometry args={[.018,.018,.55,10]}/><meshStandardMaterial color="#d2d8d8" metalness={.65}/></mesh>
     <mesh position={[0,.3,0]}><sphereGeometry args={[.045,10,10]}/><meshBasicMaterial color={stage>=2?"#d4f9ff":"#556573"}/></mesh>
   </group>
 </group>;
}

function Rover({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
 const ref=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(ref.current&&stage>=3&&!reducedMotion){ref.current.position.x=.9+Math.sin(clock.elapsedTime*.43)*.31;ref.current.rotation.y=Math.sin(clock.elapsedTime*.43)*.21}});
 return <group ref={ref} position={[.9,.19,.65]} scale={.58}>
   <mesh position={[0,.27,0]} castShadow><boxGeometry args={[.7,.27,.43]}/><meshStandardMaterial color="#e8bf89" metalness={.38} roughness={.38}/></mesh>
   <mesh position={[0,.47,0]}><boxGeometry args={[.31,.15,.28]}/><meshStandardMaterial color="#334955" metalness={.65}/></mesh>
   {[-.26,.26].flatMap(x=>[-.28,.28].map(z=><mesh key={x+":"+z} position={[x,.16,z]} rotation={[Math.PI/2,0,0]}>
     <cylinderGeometry args={[.15,.15,.09,14]}/><meshStandardMaterial color="#252f37" roughness={.88}/>
   </mesh>))}
   <mesh position={[.16,.68,0]}><cylinderGeometry args={[.025,.025,.31,10]}/><meshStandardMaterial color="#cbd4d7" metalness={.7}/></mesh>
   <mesh position={[.16,.84,0]}><boxGeometry args={[.27,.1,.19]}/><meshStandardMaterial color="#96b9c9" metalness={.7}/></mesh>
   {stage>=3&&<pointLight position={[.4,.38,.28]} color="#ffe5ac" intensity={2} distance={1.1}/>}
 </group>;
}

function Asteroid({i}:{i:number}){
 const theta=i*2.39996;const r=2.6+.4*(i%3);
 const x=Math.cos(theta)*r,z=Math.sin(theta)*r;
 const size=.13+(i%4)*.07;
 const obj=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(obj.current)obj.current.rotation.y=clock.elapsedTime*.07+i});
 return <group ref={obj} position={[x,(-.45+(i%4)*.35),z]}>
  <mesh rotation={[i*.7,i*.31,.2]}><icosahedronGeometry args={[size,1]}/><meshStandardMaterial color={i%3?"#4a5460":"#666371"} flatShading roughness={1}/></mesh>
 </group>;
}

export default function SpaceWorld({stage,reducedMotion}:Props){
 const satellite=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(satellite.current&&!reducedMotion){const t=clock.elapsedTime*.19;satellite.current.position.set(Math.cos(t)*2.27,.85+Math.sin(t*1.2)*.19,Math.sin(t)*1.1);satellite.current.rotation.y=t}});
 return <group>
   <RockGeometry/>
   <mesh position={[0,.085,0]} receiveShadow><cylinderGeometry args={[1.77,1.82,.12,13]}/><meshStandardMaterial color="#747c7f" metalness={.13} roughness={.95}/></mesh>
   <mesh position={[-.25,.14,.15]} receiveShadow><cylinderGeometry args={[1.2,1.25,.035,10]}/><meshStandardMaterial color="#626d76" roughness={.85}/></mesh>
   {Array.from({length:20},(_,i)=>{
     const a=i*2.39996;const r=.94+(i%5)*.18;
     const x=Math.sin(a)*r,z=Math.cos(a)*r;
     return <mesh key={i} position={[x,.16+(.01*(i%3)),z]} rotation={[0,a,i*.17]}>
      <boxGeometry args={[.21+(i%3)*.05,.035,.1]}/><meshStandardMaterial color={i%2?"#58626c":"#8b8177"} roughness={.92}/>
     </mesh>;
   })}
   <Observatory stage={stage}/>
   <LandingPad stage={stage}/>
   <SolarArray position={[-1.13,.2,.58]} active={stage>=2}/>
   <SolarArray position={[-1.17,.2,-.68]} active={stage>=2}/>
   <Antenna position={[.48,.16,-1.07]} active={stage>=1}/>
   <Antenna position={[-.99,.14,-.3]} active={stage>=1}/>
   <Rover stage={stage} reducedMotion={reducedMotion}/>
   {Array.from({length:10},(_,i)=><Asteroid key={i} i={i}/>)}
   <group ref={satellite} position={[2,.85,0]}>
      <mesh castShadow><boxGeometry args={[.21,.22,.25]}/><meshStandardMaterial color="#cfd2d5" metalness={.75} roughness={.27}/></mesh>
      {[-.35,.35].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[.46,.035,.25]}/><meshStandardMaterial color="#274560" metalness={.67} roughness={.26} emissive="#326b9c" emissiveIntensity={.3}/></mesh>)}
   </group>
   {stage>0&&<Sparkles count={stage*12} speed={reducedMotion?0:.25} size={2.1} scale={[3.8,2.5,3.5]} color="#a8d8ff"/>}
   <pointLight position={[0,1.7,.1]} color="#80c7e7" intensity={stage>0?5:2} distance={4.4}/>
 </group>;
}
