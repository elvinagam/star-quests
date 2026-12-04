/**
 * Cacheable, fixed-origin proxy for the CC0 lunar base environment.
 * Source: https://3d.verdagris.com/assets/lunar-base-scene
 * License: CC0-1.0. No arbitrary upstream URL is accepted.
 */
const ASSET_URL="https://3d.verdagris.com/assets/lunar-base-scene/model.glb";
export const runtime="nodejs";
export async function GET(){
  try{
    const upstream=await fetch(ASSET_URL,{
      headers:{"Accept":"model/gltf-binary,application/octet-stream"},
      next:{revalidate:86400}
    });
    if(!upstream.ok||!upstream.body){
      return new Response("Lunar base asset unavailable",{status:502});
    }
    return new Response(upstream.body,{
      status:200,
      headers:{
        "Content-Type":"model/gltf-binary",
        "Cache-Control":"public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "X-Content-Type-Options":"nosniff"
      }
    });
  }catch{
    return new Response("Lunar base asset unavailable",{status:502});
  }
}
