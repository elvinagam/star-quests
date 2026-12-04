"use client";

import { Sparkles, useGLTF, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type OtherWorldId="ocean"|"city"|"invent";
type Props={id:OtherWorldId;stage:number;reducedMotion:boolean};
type Asset="Fish1"|"Dolphin"|"Manta_ray"|"Props_Pod"|"Props_Shelf"|"Props_Capsule"|"Props_Vessel"|"Platform_4x4"|"Computer"|"Light_Square"|"Base_Large"|"Building_L"|"GeodesicDome"|"House_Cylinder"|"SolarPanel_Ground"|"MetalSupport"|"Rock_Large_1"|"Rock_Large_2";

function Artifact({name,size=1,position=[0,0,0],rotation=[0,0,0]}:{
 name:Asset;size?:number;position?:[number,number,number];rotation?:[number,number,number];
}){
 const path=["Base_Large","Building_L","GeodesicDome","House_Cylinder","SolarPanel_Ground","MetalSupport","Rock_Large_1","Rock_Large_2"].includes(name)
   ?"/models/quaternius/"+name+".glb"
   :"/models/other-worlds/"+name+".glb";
 const {scene}=useGLTF(path);
 const obj=useMemo(()=>{
  const clone=scene.clone(true);
  clone.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(clone);
  const center=box.getCenter(new THREE.Vector3());
  const spans=box.getSize(new THREE.Vector3());
  const extent=Math.max(spans.x,spans.y,spans.z,.0001);
  clone.position.set(-center.x,-box.min.y,-center.z);
  clone.traverse(child=>{if(child instanceof THREE.Mesh){child.castShadow=true;child.receiveShadow=true}});
  return {clone,extent};
 },[scene]);
 return <group position={position} rotation={rotation} scale={size/obj.extent}>
  <primitive object={obj.clone}/>
 </group>;
}

function GeologicalIsland({id}:{id:OtherWorldId}){
 const tones={ocean:"#6b939c",city:"#858681",invent:"#977f84"};
 const [color,normal,rough]=useTexture([
  "/textures/rock_ground_02_diff_1k.jpg",
  "/textures/rock_ground_02_nor_gl_1k.jpg",
  "/textures/rock_ground_02_rough_1k.jpg"
 ]);
 useMemo(()=>{
  for(const t of [color,normal,rough]){
   t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.6,1.45);t.needsUpdate=true;
  }
  color.colorSpace=THREE.SRGBColorSpace;
 },[color,normal,rough]);
 const geom=useMemo(()=>{
  const geo=new THREE.CylinderGeometry(1.46,.55,1.1,15,9);
  const p=geo.attributes.position as THREE.BufferAttribute;
  const v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);
   const theta=Math.atan2(v.z,v.x);
   const n=.13*Math.sin(theta*6.7+v.y*2.3)+.075*Math.sin(theta*12.4-v.y*3.4);
   v.x+=Math.cos(theta)*n;v.z+=Math.sin(theta)*n;
   v.y+=.037*Math.sin(v.x*3.8+v.z*4.4);
   p.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeVertexNormals();return geo;
 },[]);
 return <group>
   <mesh geometry={geom} position={[0,-.59,0]} receiveShadow castShadow>
    <meshStandardMaterial color={tones[id]} map={color} normalMap={normal} roughnessMap={rough}
       normalScale={new THREE.Vector2(.3,.3)} metalness={.05} roughness={.92}/>
   </mesh>
   <mesh position={[0,-.055,0]} receiveShadow castShadow>
     <cylinderGeometry args={[1.42,1.43,.09,15]}/>
     <meshStandardMaterial color={id==="ocean"?"#43777e":id==="city"?"#68716d":"#846976"} roughness={.84}/>
   </mesh>
   {[0,1,2,3,4].map(i=>{
     const a=i*2.27;
     return <Artifact key={i} name={i%2?"Rock_Large_1":"Rock_Large_2"}
       position={[Math.sin(a)*1.27,-.28+(i%3)*.05,Math.cos(a)*1.3]} size={.32+(i%3)*.13}
       rotation={[0,a,i*.2]}/>;
   })}
 </group>;
}
function OceanLife({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
 const reef=useRef<THREE.Group>(null);
 useFrame(({clock})=>{
  if(!reef.current||reducedMotion)return;
  reef.current.rotation.y=Math.sin(clock.elapsedTime*.19)*.25;
  reef.current.position.y=.28+Math.sin(clock.elapsedTime*.63)*.09;
 });
 return <group>
   <mesh position={[0,.03,0]} rotation={[-Math.PI/2,0,0]}>
    <circleGeometry args={[1.31,48]}/>
    <meshStandardMaterial color="#174c65" metalness={.32} roughness={.22} transparent opacity={.82}/>
   </mesh>
   <mesh position={[0,.43,0]}>
    <sphereGeometry args={[1.52,24,14,0,Math.PI*2,0,Math.PI/2]}/>
    <meshPhysicalMaterial color="#73bfbf" roughness={.12} metalness={.15} transparent opacity={.12}
      side={THREE.DoubleSide} depthWrite={false}/>
   </mesh>
   <Artifact name="Props_Pod" position={[.2,.05,-.36]} size={.82}/>
   <Artifact name="GeodesicDome" position={[-.58,.05,.18]} size={.65}/>
   {Array.from({length:11},(_,i)=>{
    const a=i*2.4;const r=.7+(i%4)*.12;
    return <group key={i} position={[Math.cos(a)*r,.12,Math.sin(a)*r]}>
       <mesh rotation={[.25,i*.8,.3]}>
        <dodecahedronGeometry args={[.15+(i%3)*.04,1]}/>
        <meshStandardMaterial color={i%3===0?"#c48a78":i%3===1?"#6d8b82":"#789da4"} roughness={.88}/>
       </mesh>
       <mesh position={[0,.2,0]} rotation={[.2,i*.8,.12]}>
        <coneGeometry args={[.075,.35+(i%3)*.1,7]}/>
        <meshStandardMaterial color={i%2===0?"#8ebcb4":"#aa8f8a"} roughness={.82}/>
       </mesh>
    </group>;
   })}
   <group ref={reef} position={[.3,.32,.1]}>
    <Artifact name="Fish1" size={.39} position={[-.4,0,.2]} rotation={[0,-.8,0]}/>
    <Artifact name="Manta_ray" size={.53} position={[.15,.2,-.15]} rotation={[0,.8,.1]}/>
    <Artifact name="Dolphin" size={.48} position={[.45,.1,.28]} rotation={[0,-.5,.15]}/>
   </group>
   <pointLight position={[0,.8,.1]} color="#65bdd1" intensity={stage>0?4:2.2} distance={3}/>
 </group>;
}
function CityDistrict({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
 const pulse=useRef<THREE.Mesh>(null);
 useFrame(({clock})=>{
  if(pulse.current&&!reducedMotion){
   const mat=pulse.current.material as THREE.MeshBasicMaterial;
   mat.opacity=.3+.13*Math.sin(clock.elapsedTime*1.5);
  }
 });
 return <group>
   <Artifact name="Platform_4x4" size={2.6} position={[0,.01,0]}/>
   <Artifact name="Building_L" size={1.25} position={[-.5,.1,-.48]} rotation={[0,.4,0]}/>
   <Artifact name="House_Cylinder" size={.85} position={[.58,.1,-.56]}/>
   <Artifact name="GeodesicDome" size={.7} position={[-.58,.1,.45]}/>
   <Artifact name="Props_Pod" size={.58} position={[.51,.1,.46]}/>
   <Artifact name="SolarPanel_Ground" size={.44} position={[.08,.12,-.83]}/>
   <Artifact name="Light_Square" size={.3} position={[-.87,.28,-.1]}/>
   <Artifact name="Light_Square" size={.3} position={[.9,.28,.18]}/>
   <mesh ref={pulse} position={[0,.11,0]} rotation={[-Math.PI/2,0,0]}>
    <ringGeometry args={[.83,.86,48]}/>
    <meshBasicMaterial color="#b4d6c2" transparent opacity={.28} side={THREE.DoubleSide}/>
   </mesh>
   <pointLight color="#f2c791" position={[.28,1,.1]} intensity={stage>0?4:1.8} distance={3}/>
 </group>;
}
function Workshop({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
 const sculpture=useRef<THREE.Mesh>(null);
 useFrame(({clock},dt)=>{if(sculpture.current&&!reducedMotion)sculpture.current.rotation.y+=dt*.15});
 return <group>
   <Artifact name="Platform_4x4" size={2.3} position={[0,0,0]}/>
   <Artifact name="Props_Pod" size={1} position={[-.52,.07,-.39]} rotation={[0,.6,0]}/>
   <Artifact name="Props_Shelf" size={.92} position={[.67,.07,-.49]} rotation={[0,-.2,0]}/>
   <Artifact name="Props_Capsule" size={.57} position={[-.62,.07,.55]}/>
   <Artifact name="Props_Vessel" size={.51} position={[.64,.07,.59]}/>
   <Artifact name="Computer" size={.53} position={[.28,.45,-.18]} rotation={[0,-.35,0]}/>
   <Artifact name="Light_Square" size={.27} position={[-.03,.23,.92]}/>
   <mesh ref={sculpture} position={[0,.53,.2]}>
     <icosahedronGeometry args={[.22,1]}/>
     <meshStandardMaterial color="#adbcbb" metalness={.62} roughness={.24} emissive="#dfc6ad" emissiveIntensity={stage>=2?.6:.08}/>
   </mesh>
   <pointLight color="#f1bca6" position={[0,1,.1]} intensity={stage>0?4:2} distance={3}/>
 </group>;
}
export default function OtherWorld({id,stage,reducedMotion}:Props){
 return <group>
  <GeologicalIsland id={id}/>
  {id==="ocean"?<OceanLife stage={stage} reducedMotion={reducedMotion}/>:id==="city"?<CityDistrict stage={stage} reducedMotion={reducedMotion}/>:<Workshop stage={stage} reducedMotion={reducedMotion}/>}
  {stage>0&&<Sparkles count={10+stage*8} size={1.3} speed={reducedMotion?0:.1} scale={[3,2.3,3]}
     color={id==="ocean"?"#a3f2ef":id==="city"?"#fee0ab":"#e2b8d6"}/>}
 </group>;
}
