import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { TGALoader } from 'three/addons/loaders/TGALoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
THREE.DefaultLoadingManager.addHandler(/\.tga$/i, new TGALoader());
export async function loadAny(path, opts = {}) {
  if (/\.fbx$/i.test(path)) { const o = await new FBXLoader().loadAsync(path); return { scene: o, animations: o.animations }; }
  if (path.endsWith('.glb')) return new GLTFLoader().loadAsync(path);
  if (path.endsWith('.obj')) {
    const l = new OBJLoader();
    if (opts.mtl) { const dir = path.slice(0, path.lastIndexOf('/') + 1); const m = await new MTLLoader().setPath(dir).loadAsync(opts.mtl); m.preload(); l.setMaterials(m); }
    const o = await l.loadAsync(path); return { scene: o, animations: [] };
  }
}
