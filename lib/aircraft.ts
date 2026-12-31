import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

// Adapted from mmiguelsantos013's DJI Mini 5 Pro. See the footer for attribution.
// Keep the source camera and sensors intact. Only the motors need moving parts.
export async function createAircraft(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) throw new Error("WebGL unavailable");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model = await loader.loadAsync("/mini-5-pro.glb");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    alpha: true,
  });
  renderer.setSize(1280, 800, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 10);
  const craft = new THREE.Group();
  model.scene.position.y = -0.1553352;
  craft.add(model.scene);
  scene.add(craft, new THREE.HemisphereLight(0xe9f5ff, 0xb5c8e4, 2.4));
  function light(
    color: number,
    intensity: number,
    x: number,
    y: number,
    z: number,
  ) {
    const sun = new THREE.DirectionalLight(color, intensity);
    sun.position.set(x, y, z);
    scene.add(sun);
  }
  light(0xfff5e7, 3.1, 3, 5, 2);
  light(0xcceaff, 3, -2, 2, -3);
  light(0xffffff, 1.45, 1, -2, -1);
  const metal = new THREE.MeshStandardMaterial({
    color: 0x515663,
    metalness: 0.52,
    roughness: 0.33,
  });
  const black = new THREE.MeshStandardMaterial({
    color: 0x15181f,
    metalness: 0.36,
    roughness: 0.42,
  });
  const rotors: THREE.Group[] = [];
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x172333,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const air = new THREE.MeshBasicMaterial({
    color: 0x29313d,
    opacity: 0.13,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const tip = new THREE.MeshBasicMaterial({
    color: 0xffb32c,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    for (const front of [true, false]) {
      const x = front ? 0.207 : -0.319,
        z = (front ? 0.394 : 0.262) * side;
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.036, front ? 0.031 : 0.046, 32),
        metal,
      );
      hub.position.set(x, front ? 0.009 : 0.0015, z);
      craft.add(hub);
      const rotor = new THREE.Group();
      rotor.position.set(x, 0.03, z);
      craft.add(rotor);
      const disc = new THREE.Mesh(
        new THREE.RingGeometry(0.024, 0.235, 96),
        air,
      );
      disc.rotation.x = -Math.PI / 2;
      rotor.add(disc);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.019, 0.027, 0.013, 32),
        black,
      );
      rotor.add(cap);
      for (const dir of [-1, 1]) {
        const blade = new THREE.Mesh(
          new THREE.SphereGeometry(1, 20, 8),
          bladeMat,
        );
        blade.scale.set(0.117, 0.003, 0.019);
        blade.position.x = dir * 0.116;
        rotor.add(blade);
        const accent = new THREE.Mesh(
          new THREE.RingGeometry(
            0.217,
            0.231,
            10,
            1,
            dir === 1 ? 0 : Math.PI,
            0.19,
          ),
          tip,
        );
        accent.rotation.x = -Math.PI / 2;
        rotor.add(accent);
      }
      rotors.push(rotor);
    }
  }
  function frame(time: number, turn: number, dx: number, dy: number) {
    const angle = 0.42 + 2.78 * turn + 0.12 * dx;
    camera.position.set(
      1.69 * Math.cos(angle),
      1.69 * (-0.16 + 0.41 * Math.sin(turn * 2.4) + 0.08 * dy),
      -1.69 * Math.sin(angle),
    );
    camera.lookAt(0, 0, 0);
    craft.rotation.z = -0.13 * Math.sin(turn * Math.PI);
    rotors.forEach((rotor, i) => {
      rotor.rotation.y = time * 0.031 * (i === 0 || i === 3 ? 1 : -1) + i;
    });
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry.dispose();
        node.material.map?.dispose();
        node.material.dispose();
      }
    });
    renderer.dispose();
  }
  return { frame, dispose };
}
