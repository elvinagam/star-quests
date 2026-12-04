"use client";

import { Sparkles, useGLTF, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Component, Suspense, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import SpaceWorld from "./SpaceWorld";

/**
 * CC0 complete research base — by Theodore Egling, Verdagris 3D Assets:
 * https://3d.verdagris.com/assets/lunar-base-scene
 * ~133k triangles, 75 meshes, 41 baked textures, 2.37MB meshopt+WebP.
 * Source explicitly provides this R3F loading URL.
 * The fallback ensures explorer remains functional if upstream is unavailable.
 */
const MODEL_URL="https://3d.verdagris.com/assets/lunar-base-scene/model.glb";

function LunarArchitecture({stage}:{stage:number}){
  const {scene}=useGLTF(MODEL_URL);
  const {root,scale}=useMemo(()=>{
    const clone=scene.clone(true);
    clone.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(clone);
    const center=bounds.getCenter(new THREE.Vector3());
    const extents=bounds.getSize(new THREE.Vector3());
    const fitted=4.06/Math.max(extents.x,extents.z,.001);
    clone.position.set(-center.x,-bounds.min.y,-center.z);
    clone.traverse(obj=>{
      if(obj instanceof THREE.Mesh){obj.castShadow=true;obj.receiveShadow=true;}
    });
    return {root:clone,scale:fitted};
  },[scene]);
  return <group position={[0,.025,0]} scale={scale}>
    <primitive object={root}/>
    {stage>=1&&<pointLight position={[-3,5,-3]} color="#9bdbff" intensity={18} distance={14}/>}
    {stage>=2&&<pointLight position={[5,4,5]} color="#ffe4af" intensity={18} distance={14}/>}
  </group>;
}

function FloatingStrata(){
  const [diffuse,normal,rough]=useTexture([
    "/textures/rock_ground_02_diff_1k.jpg",
    "/textures/rock_ground_02_nor_gl_1k.jpg",
    "/textures/rock_ground_02_rough_1k.jpg"
  ]);
  useMemo(()=>{
    for(const t of [diffuse,normal,rough]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1.5);t.needsUpdate=true;}
    diffuse.colorSpace=THREE.SRGBColorSpace;
  },[diffuse,normal,rough]);
  const stone=useMemo(()=>{
    const geom=new THREE.CylinderGeometry(2.25,.94,1.56,19,10);
    const p=geom.attributes.position as THREE.BufferAttribute;
    const v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const angle=Math.atan2(v.z,v.x);
      const distort=.16*Math.sin(angle*7.2+v.y*3)+.08*Math.cos(angle*11.9-v.y*4.2);
      v.x+=Math.cos(angle)*distort;
      v.z+=Math.sin(angle)*distort;
      v.y+=.09*Math.sin(v.x*3.8+v.z*4.1);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    geom.computeVertexNormals();
    return geom;
  },[]);
  return <mesh geometry={stone} position={[0,-.82,0]} receiveShadow castShadow>
    <meshStandardMaterial color="#aaa9a6" map={diffuse} normalMap={normal}
      normalScale={new THREE.Vector2(.26,.26)} roughnessMap={rough} roughness={.93} metalness={.03}/>
  </mesh>;
}

function SurveyDrone({reducedMotion}:{reducedMotion:boolean}){
  const group=useRef<THREE.Group>(null);
  useFrame(({clock})=>{
    if(!group.current||reducedMotion)return;
    const t=clock.elapsedTime*.16;
    group.current.position.set(Math.sin(t)*2.35,1.6+Math.sin(t*1.3)*.14,Math.cos(t)*1.45);
    group.current.rotation.y=-t+.4;
  });
  return <group ref={group} position={[2,1.5,1.2]}>
    <mesh castShadow>
      <capsuleGeometry args={[.10,.27,6,12]}/>
      <meshStandardMaterial color="#cbd6d9" metalness={.75} roughness={.24}/>
    </mesh>
    <mesh position={[-.29,0,0]}><boxGeometry args={[.38,.025,.22]}/><meshStandardMaterial color="#1a3e58" metalness={.6}/></mesh>
    <mesh position={[.29,0,0]}><boxGeometry args={[.38,.025,.22]}/><meshStandardMaterial color="#1a3e58" metalness={.6}/></mesh>
    <pointLight color="#a8e6ff" intensity={2.1} distance={1.2} position={[0,.13,0]}/>
  </group>;
}
class ModelBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export default function LunarBaseWorld({stage,reducedMotion}:{stage:number;reducedMotion:boolean}){
  return <group>
    <FloatingStrata/>
    <ModelBoundary fallback={<SpaceWorld stage={stage} reducedMotion={reducedMotion}/>}>
      <Suspense fallback={<SpaceWorld stage={stage} reducedMotion={reducedMotion}/>}>
        <LunarArchitecture stage={stage}/>
      </Suspense>
    </ModelBoundary>
    <SurveyDrone reducedMotion={reducedMotion}/>
    {stage>=1&&<Sparkles count={15+stage*8} scale={[4.7,2.4,4.5]} size={1.3} speed={reducedMotion?0:.12} color="#b8e4fa"/>}
  </group>;
}
