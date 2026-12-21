# Bundled libraries

## three.js r187 (MIT)

`three.min.js` is the unmodified three.js 0.187.0 package from the npm registry (`three-0.187.0.tgz`, SHA-256 `ff540832ded0cfe919764d24a3d88f3e2a05f23303f876423e4f893841e90728`), bundled into one classic script so the show runs from file:// without modules. Licence: `three-LICENSE.txt`. The entry point re-exports the core and three add-ons:

```js
export * from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
```

Built with esbuild: `bundle: true, minify: true, format: 'iife', globalName: 'THREE', target: ['chrome100'], legalComments: 'none'`, with the banner line that heads the file. Output SHA-256 `f429b4f1e54278c23a59574dc2b5045167ee8dfb855ae258b8238d8c10b34cf0`.

## GSAP 3.13.0 core

`gsap.min.js` is the unmodified classic browser distribution of GSAP 3.13.0 core ([distributed file](https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js), SHA-256 `96c01b81f44a3290e2b4532f55e2c9534b2adc43273a19f3756b2cb41f0fd0b6`). Its copyright notice is in the file header; `gsap-README.md` identifies the [GSAP standard licence](https://gsap.com/standard-license/).

## Fonts and logos

The fonts (sources and licences in `assets/fonts/SOURCES.md`) and the Muttaka and Wadi Makkah logos in `assets/` are shared with the poster and built by `tools/prepare-assets.py`.
