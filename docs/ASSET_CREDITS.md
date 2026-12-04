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
