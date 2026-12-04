"use client";

import { Sparkles, useGLTF, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Space Explorers — asset-based environment slice.
 * Actual Quaternius CC0 glTF models (NOT procedural placeholder props):
 * public/models/quaternius/*.glb. See docs/ASSET_CREDITS.md.
 */
type Props = {stage:number;reducedMotion:boolean};
type ModelName =
  | "Base_Large"|"Building_L"|"GeodesicDome"|"Roof_Radar"|"Roof_Antenna"
  | "SolarPanel_Ground"|"Rover_1"|"Rock_Large_1"|"Rock_Large_2"
  | "Rock_3"|"House_Cylinder"|"MetalSupport"|"Connector";

function Model({name,position=[0,0,0],size=1,rotation=[0,0,0]}:{
  name:ModelName;position?:[number,number,number];size?:number;rotation?:[number,number,number];
}){
  const gltf=useGLTF("/models/quaternius/"+name+".glb");
  const fitted=useMemo(()=>{
    const obj=gltf.scene.clone(true);
    obj.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(obj);
    const center=bounds.getCenter(new THREE.Vector3());
    const extent=bounds.getSize(new THREE.Vector3());
    const norm=Math.max(extent.x,extent.z,extent.y,.001);
    // Align models to their base; grouped materials remain those of the source.
    obj.position.set(-center.x,-bounds.min.y,-center.z);
    obj.traverse(child=>{
      if(child instanceof THREE.Mesh){child.castShadow=true;child.receiveShadow=true;}
    });
    return {obj,norm};
  },[gltf.scene]);
  return <group position={position} rotation={rotation} scale={size/fitted.norm}>
    <primitive object={fitted.obj} />
  </group>;
}

function FloatingBedrock(){
  const [diffuse,normal,rough]=useTexture([
    "/textures/rock_ground_02_diff_1k.jpg",
    "/textures/rock_ground_02_nor_gl_1k.jpg",
    "/textures/rock_ground_02_rough_1k.jpg"
  ]);
  useMemo(()=>{
    [diffuse,normal,rough].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2.3,1.7);t.needsUpdate=true;});
    diffuse.colorSpace=THREE.SRGBColorSpace;
  },[diffuse,normal,rough]);
  const geometry=useMemo(()=>{
    const g=new THREE.CylinderGeometry(2.19,1.18,1.45,15,8);
    const p=g.attributes.position as THREE.BufferAttribute;
    const v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const a=Math.atan2(v.z,v.x);
      const noise=Math.sin(a*5.7+v.y*1.6)*.15+Math.sin(a*13.4-v.y*4.2)*.055;
      v.x+=Math.cos(a)*noise;
      v.z+=Math.sin(a)*noise;
      v.y+=Math.sin(v.x*3.5+v.z*3.2)*.05;
      p.setXYZ(i,v.x,v.y,v.z);
    }
    g.computeVertexNormals();return g;
  },[]);
  return <group>
    <mesh geometry={geometry} position={[0,-.76,0]} receiveShadow castShadow>
      <meshStandardMaterial color="#b6b7b4" map={diffuse} normalMap={normal} normalScale={new THREE.Vector2(.36,.36)} roughnessMap={rough} metalness={.04} roughness={.92}/>
    </mesh>
    <mesh position={[0,-.06,0]} receiveShadow castShadow>
      <cylinderGeometry args={[2.09,2.13,.1,15]}/>
      <meshStandardMaterial color="#a9adb0" map={diffuse} normalMap={normal} normalScale={new THREE.Vector2(.26,.26)} roughnessMap={rough} roughness={.98}/>
    </mesh>
    {/* Extruded ledges break the perfectly symmetrical silhouette */}
    {[0,1,2,3,4,5,6,7].map(i=>{
      const a=i*2.39,r=1.65+(i%3)*.14;
      return <Model key={i} name={i%3===0?"Rock_Large_2":i%2===0?"Rock_3":"Rock_Large_1"}
        position={[Math.cos(a)*r,-.38+(i%3)*.09,Math.sin(a)*r]}
        rotation={[.05*i,a,-.1*i]} size={.7+(i%4)*.23}/>;
    })}
  </group>;
}
function EnergySpine({stage}:{stage:number}){
 const group=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(group.current)group.current.rotation.y=clock.elapsedTime*.04});
 return <group ref={group} position={[-.38,.11,-.08]}>
   <mesh position={[0,.08,0]} receiveShadow>
     <cylinderGeometry args={[.58,.64,.18,32]}/>
     <meshStandardMaterial color="#333f4b" metalness={.66} roughness={.4}/>
   </mesh>
   <mesh position={[0,.195,0]} rotation={[-Math.PI/2,0,0]}>
     <ringGeometry args={[.46,.51,50]}/>
     <meshBasicMaterial color={stage>0?"#b9e1e9":"#627487"} side={THREE.DoubleSide}/>
   </mesh>
   {stage>0&&<pointLight position={[0,.5,0]} color="#a7ddfc" intensity={4} distance={3.2}/>}
 </group>;
}
function CommunicationDish({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
 const rot=useRef<THREE.Group>(null);
 useFrame(({clock})=>{
   if(rot.current&&!reducedMotion)rot.current.rotation.y=stage?Math.sin(clock.elapsedTime*.2)*.65:.1;
 });
 return <group position={[-.9,.24,-1.03]}>
   <Model name="MetalSupport" size={.56}/>
   <group ref={rot} position={[0,.43,0]} rotation={[0,.1,-.18]}>
     <Model name="Roof_Radar" size={.88}/>
   </group>
 </group>;
}
function RoverRoute({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
 const ref=useRef<THREE.Group>(null);
 useFrame(({clock})=>{
   if(!ref.current)return;
   const t=reducedMotion?0:clock.elapsedTime*.36;
   ref.current.position.set(1.12+(stage===3?Math.sin(t)*.23:0),.08,.72+(stage===3?Math.cos(t)*.13:0));
   ref.current.rotation.y=stage===3?Math.sin(t)*.16:-.28;
 });
 return <group ref={ref}>
   <Model name="Rover_1" size={.62}/>
   {stage===3&&<pointLight color="#f8d6a4" position={[.2,.27,.3]} intensity={3} distance={1.2}/>}
 </group>;
}
function OrbitingBeacon({reducedMotion,stage}:{reducedMotion:boolean;stage:number}){
 const ref=useRef<THREE.Group>(null);
 useFrame(({clock})=>{
   if(!ref.current||reducedMotion)return;
   const t=clock.elapsedTime*.17;
   ref.current.position.set(Math.cos(t)*2.6,.8+Math.sin(t*2)*.18,Math.sin(t)*1.15);
   ref.current.rotation.y=-t;
 });
 return <group ref={ref} position={[2.4,.8,.5]} scale={.28}>
   <Model name="Roof_Antenna" size={1.6}/>
   <mesh position={[0,.25,0]}>
     <sphereGeometry args={[.14,12,12]}/>
     <meshBasicMaterial color={stage>0?"#fff2d0":"#536b7b"}/>
   </mesh>
 </group>;
}

export default function SpaceWorld({stage,reducedMotion}:Props){
 return <group>
   <FloatingBedrock/>
   <EnergySpine stage={stage}/>
   {/* An actual modeled geodesic research station, hangar, structures and infrastructure */}
   <group position={[-.35,.12,.06]}>
      <Model name="Base_Large" size={2.07}/>
      <Model name="GeodesicDome" position={[-.26,.18,0]} size={1.31}/>
   </group>
   <Model name="Building_L" position={[.78,.08,-.72]} rotation={[0,-.45,0]} size={1.15}/>
   <Model name="House_Cylinder" position={[1.28,.06,.45]} size={.72}/>
   <CommunicationDish stage={stage} reducedMotion={reducedMotion}/>
   <Model name="Roof_Antenna" position={[.18,.2,-1.35]} size={.66}/>
   {stage>=2&&<>
     <Model name="SolarPanel_Ground" position={[-1.45,.08,.65]} rotation={[0,.3,0]} size={.98}/>
     <Model name="SolarPanel_Ground" position={[-1.3,.08,-.45]} rotation={[0,-.2,0]} size={.86}/>
   </>}
   <Model name="Connector" position={[.23,.06,1]} rotation={[0,-.65,0]} size={.91}/>
   <RoverRoute stage={stage} reducedMotion={reducedMotion}/>
   <OrbitingBeacon stage={stage} reducedMotion={reducedMotion}/>
   {stage>0&&<Sparkles count={12+stage*13} speed={reducedMotion?0:.13} scale={[4.3,2.4,4]} size={1.3} color="#a8d5f4"/>}
   <pointLight color="#95c3db" position={[-.4,1.9,-.08]} intensity={stage>0?4:1.8} distance={4.2}/>
 </group>;
}

(["Base_Large","Building_L","GeodesicDome","Roof_Radar","Roof_Antenna","SolarPanel_Ground","Rover_1","Rock_Large_1","Rock_Large_2","Rock_3","House_Cylinder","MetalSupport","Connector"] as const).forEach(name=>useGLTF.preload("/models/quaternius/"+name+".glb"));
