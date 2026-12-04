# Third-party 3D assets and provenance

## Quaternius — Ultimate Space Kit

The `public/models/quaternius/*.glb` files are **real, imported 3D models** from Quaternius's **Ultimate Space Kit**, which is explicitly marked **CC0 1.0** on the author's pack page.

- Creator and pack: https://quaternius.com/packs/ultimatespacekit.html
- License: https://creativecommons.org/publicdomain/zero/1.0/
- Accessible upstream model mirror and provenance: https://github.com/trebeljahr/quaternius-showcase
- Source subfolder: `public/glb/ultimate_space_pack/`
- Upstream filenames: `<name>-transformed.glb`
- This import: 2026-12-03
- Models: `Base_Large`, `Building_L`, `GeodesicDome`, `Roof_Radar`, `Roof_Antenna`, `SolarPanel_Ground`, `Rover_1`, `Rock_Large_1`, `Rock_Large_2`, `Rock_3`, `House_Cylinder`, `MetalSupport`, `Connector`.

Attribution is not required by CC0, but is offered here as a courtesy and for an auditable source trail.

**Important artistic caveat:** These are compact game-ready models, **not photorealistic architectural scans**. The asset-first pipeline is functioning, but it is a transitional visual slice; the final realistic Space environment will require consistent high-resolution terrain, considered art composition, richer materials and lighting, and possibly a professionally authored observatory model. Do not imply this pack by itself meets our cinematic concept-art reference.

## Architecture

The source models are vendored so runtime rendering does not depend on a third-party CDN. Space Explorer layout in `src/components/worlds/SpaceWorld.tsx` references GLBs with Drei `useGLTF`; each asset is normalized by its bounding box, grouped in a world scene and animated by shared quest stage. Assets are intentionally kept separate from curriculum and progress logic.

## Future asset criteria

1. License explicitly allows redistribution of the exact model, textures and derivatives.
2. glTF 2.0 / GLB compatible, no undeclared external texture dependencies.
3. Reasonable draw calls and GPU memory after optimization.
4. Scale and orientation consistent across models; real use requires a visual QA pass.
5. Avoid forcing cartoonish low-poly assets into a realism target. Build a coherent, not patchwork, environment.


## Poly Haven — Rock Ground 02

The files `public/textures/rock_ground_02_{diff,nor_gl,rough}_1k.jpg` are CC0 PBR material maps from **Rock Ground 02**, created by Rob Tuytel and hosted by Poly Haven.

- Original asset: https://polyhaven.com/a/rock_ground_02
- Poly Haven CC0: https://polyhaven.com/license
- Redistributable mirror used for obtaining individual 1K JPG files: https://github.com/zuujis-cc0/polyhaven-textures-ground-and-terrain-4
- Maps: diffuse, OpenGL tangent-space normal, roughness.
- Usage: `FloatingBedrock` in `src/components/worlds/SpaceWorld.tsx`.

The three maps are bundled at 1K to avoid a runtime request to an external asset host. `useTexture` applies proper color-space handling to diffuse and repeats the maps over the terrain.

## Expedition feature — 2026-12-03

- `/space`: separate full-screen **Space Explorers** route, built on the existing React Three Fiber stack.
- `src/components/ExpeditionScene.tsx`: cinematic camera navigation with constrained orbit, hotspots, actual 3D SpaceWorld assets, responsive render quality.
- `src/components/SpaceExpedition.tsx`: three interactive starter missions (classification, gravity comparison and rover design). Completion is **in-session only**, with no account records, claims of scientific validation, or sensitive data collection.
- All code for the new route is independently written and **does not copy** GPL-3.0-licensed source code from `Holymaiden/fihaa.my.id`. Its idea of combining orbit view and close-up exploration influenced the design, not implementation.


## Verdagris 3D Assets — Lunar Base Scene (complete environment)

The dedicated `/space` route now prefers a complete **CC0-1.0** lunar research-base environment by **Theodore Egling**. This is a larger visual-quality improvement over the standalone Quaternius props:

- Asset: https://3d.verdagris.com/assets/lunar-base-scene
- License on the asset page: CC0 1.0 Universal
- Source published as a self-contained meshopt/WebP GLB (~2.37 MB, 133.4k triangles, 75 meshes, 41 textures).
- Source model endpoint: `https://3d.verdagris.com/assets/lunar-base-scene/model.glb`
- Used in `src/components/worlds/LunarBaseWorld.tsx` with Drei `useGLTF`, accessed via a fixed first-party streaming proxy at `/api/assets/lunar-base` (`src/app/api/assets/lunar-base/route.ts`).
- This remote endpoint is an **external runtime dependency** because the 2.37 MB GLB is not yet vendored into the GitHub repository. The proxy serves the CC0 GLB through the app’s origin with CDN caching. When the upstream cannot be fetched, the existing locally hosted Quaternius Space scene is used instead.
- The separate rock substrate uses locally bundled Poly Haven PBR maps.
- The old root-level 4-world scene still includes placeholder worlds. `/space` is the richer, fully navigable playable experience.

License and file dimensions checked against the original asset listing on 2026-12-03.


## Additional Quaternius CC0 GLB assets — three non-Space worlds

To replace the original Ocean, Future City and Young Innovators spherical placeholder renderers, the project now vendors **ten additional CC0 GLB models** in `public/models/other-worlds`:

- Quaternius **Animated Fish Pack**: `Fish1`, `Dolphin`, `Manta_ray`. Upstream: `trebeljahr/quaternius-showcase/public/glb/fish_pack`. Attribution source: https://quaternius.com/
- Quaternius **Ultimate Modular Sci-Fi Pack**: `Props_Pod`, `Props_Shelf`, `Props_Capsule`, `Props_Vessel`. Upstream: `public/glb/modular_sci_fi`.
- Quaternius **Cyberpunk Game Kit**: `Platform_4x4`, `Computer`, `Light_Square`. Upstream: `public/glb/cyberpunk_pack`.
- Licensing corroboration: https://github.com/trebeljahr/quaternius-showcase/blob/main/LICENSES.md (all three packs CC0-1.0).
- Assembly: `src/components/worlds/OtherWorlds.tsx`, with existing Space GLBs and Poly Haven PBR terrain maps for cross-world material cohesion.

These are medium-detail, consistent, lightweight models, **not a claim to match cinematic photographic concept art**. The desired end-state still requires curated scene composition, consistent authored assets, and device-verified visual quality. World design avoids empty colored spheres and supports modest ambient life even before official class-level progression.
