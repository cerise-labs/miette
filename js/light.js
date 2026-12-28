// Soft surroundings that everything reflects: a pale dawn, a warm shop window.
import { THREE, scene, renderer, col } from './core.js';

export function studio(intensity = 0.72) {
  const env = new THREE.Scene(); env.background = col('#cfb29c').multiplyScalar(0.5);
  const card = (c, i, p, s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(i) })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); };
  card('#fff0dc', 13, [-7, 6, 4], [2.4, 4.8, 0.1]); card('#fff0dc', 13, [-4.6, 6.4, 6.4], [2.4, 4.8, 0.1]);
  card('#ffe6d0', 3, [8, 4, 4], [5, 5, 0.1]); card('#ffeede', 2.4, [0, 10, 2], [9, 6, 0.1]); card('#c9b6e8', 1.5, [3, 3, -10], [14, 6, 0.1]);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture; scene.environmentIntensity = intensity;
}
