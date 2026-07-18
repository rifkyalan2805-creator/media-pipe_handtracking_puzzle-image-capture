import * as THREE from 'three';
import type { Piece } from '@types';
import { imageDataToCanvas } from '@utils';
import { PuzzleEngine } from '../PuzzleEngine';
import { PhysicsEngine, type ShardState } from '../PhysicsEngine';

/**
 * Owns the Three.js scene for the shatter effect: builds a textured plane per
 * puzzle piece at its on-screen grid position, then runs the PhysicsEngine to
 * explode them toward the camera while fading out. The only place that touches
 * WebGL. Imperative (no React) so disposal is explicit.
 */
export class ShatterScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly puzzle = new PuzzleEngine();
  private readonly physics = new PhysicsEngine();

  private meshes: THREE.Mesh[] = [];
  private shards: ShardState[] = [];
  private rafId = 0;
  private lastTime = 0;
  private running = false;
  private onDone?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.z = 5;

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const directional = new THREE.DirectionalLight(0xffffff, 0.5);
    directional.position.set(1, 1, 2);
    this.scene.add(directional);

    this.resize();
  }

  /** Convert a viewport pixel point to a world point on the z=0 plane. */
  private pxToWorld(px: number, py: number, w: number, h: number): THREE.Vector3 {
    const scale = this.worldPerPixel(h);
    return new THREE.Vector3((px - w / 2) * scale, (h / 2 - py) * scale, 0);
  }

  /** World units per CSS pixel at the z=0 plane. */
  private worldPerPixel(h: number): number {
    const vFov = (this.camera.fov * Math.PI) / 180;
    return (2 * Math.tan(vFov / 2) * this.camera.position.z) / h;
  }

  private resize(): { w: number; h: number } {
    const canvas = this.renderer.domElement;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    if (canvas.width !== w || canvas.height !== h) {
      this.renderer.setSize(w, h, false);
    }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    return { w, h };
  }

  /** Build meshes from the (placed) pieces and start the explosion. */
  start(pieces: Piece[], onDone: () => void): void {
    this.clearMeshes();
    const { w, h } = this.resize();
    const vp = { width: w, height: h };
    const planeSize = this.puzzle.cellSize(vp) * this.worldPerPixel(h);

    const positions = pieces.map((piece) => {
      const center = this.puzzle.slotCenter(piece.currentSlot, vp);
      const world = this.pxToWorld(center.x, center.y, w, h);

      const texture = new THREE.CanvasTexture(imageDataToCanvas(piece.imageData));
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 1,
        metalness: 0,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(planeSize, planeSize), material);
      mesh.position.copy(world);
      this.scene.add(mesh);
      this.meshes.push(mesh);

      return { x: world.x, y: world.y, z: world.z };
    });

    this.shards = this.physics.explode(positions);
    this.onDone = onDone;
    this.lastTime = performance.now();
    this.running = true;
    this.rafId = requestAnimationFrame(this.loop);
  }

  private readonly loop = (now: number): void => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.resize();

    const done = this.physics.update(this.shards, dt);
    for (let i = 0; i < this.meshes.length; i++) {
      const shard = this.shards[i];
      const mesh = this.meshes[i];
      mesh.position.set(shard.position.x, shard.position.y, shard.position.z);
      mesh.rotation.set(shard.rotation.x, shard.rotation.y, shard.rotation.z);
      (mesh.material as THREE.MeshStandardMaterial).opacity = shard.opacity;
    }
    this.renderer.render(this.scene, this.camera);

    if (done) this.stop();
  };

  private stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.clearMeshes();
    this.renderer.clear();
    const callback = this.onDone;
    this.onDone = undefined;
    callback?.();
  }

  private clearMeshes(): void {
    for (const mesh of this.meshes) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.map?.dispose();
      material.dispose();
    }
    this.meshes = [];
    this.shards = [];
  }

  dispose(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.clearMeshes();
    this.renderer.dispose();
  }
}
