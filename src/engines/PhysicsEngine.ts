import type { Vec3 } from '@types';
import { clamp } from '@utils';

/** Per-shard physics state (engine-agnostic; a renderer maps it to a mesh). */
export interface ShardState {
  position: Vec3;
  velocity: Vec3;
  rotation: Vec3;
  angularVelocity: Vec3;
  opacity: number;
  /** Seconds since the explosion started. */
  age: number;
}

export interface PhysicsConfig {
  /** Downward acceleration applied to vy (units/s²). */
  gravity: number;
  /** Total animation length (s). */
  duration: number;
  /** When opacity starts fading (s). */
  fadeStart: number;
}

export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  gravity: -0.5,
  duration: 2,
  fadeStart: 0.5,
};

const rand = (min: number, max: number): number => min + Math.random() * (max - min);

/**
 * Simple ballistic physics for the shatter effect. Pure: it only mutates the
 * plain `ShardState[]` it's given — no Three.js, no DOM. A renderer applies the
 * state to meshes each frame.
 */
export class PhysicsEngine {
  private readonly config: PhysicsConfig;

  constructor(config: Partial<PhysicsConfig> = {}) {
    this.config = { ...DEFAULT_PHYSICS_CONFIG, ...config };
  }

  get duration(): number {
    return this.config.duration;
  }

  /** Seed one shard per piece: random velocity (z toward camera) + spin. */
  explode(positions: Vec3[]): ShardState[] {
    return positions.map((position) => ({
      position: { ...position },
      velocity: { x: rand(-2, 2), y: rand(-2, 2), z: rand(3, 8) },
      rotation: { x: 0, y: 0, z: 0 },
      angularVelocity: { x: rand(-5, 5), y: rand(-5, 5), z: rand(-3, 3) },
      opacity: 1,
      age: 0,
    }));
  }

  /** Integrate one frame. Returns true when the whole animation is finished. */
  update(shards: ShardState[], dt: number): boolean {
    const { gravity, duration, fadeStart } = this.config;
    let done = true;

    for (const s of shards) {
      s.age += dt;
      s.velocity.y += gravity * dt;

      s.position.x += s.velocity.x * dt;
      s.position.y += s.velocity.y * dt;
      s.position.z += s.velocity.z * dt;

      s.rotation.x += s.angularVelocity.x * dt;
      s.rotation.y += s.angularVelocity.y * dt;
      s.rotation.z += s.angularVelocity.z * dt;

      s.opacity =
        s.age <= fadeStart
          ? 1
          : clamp(1 - (s.age - fadeStart) / (duration - fadeStart), 0, 1);

      if (s.age < duration) done = false;
    }

    return done;
  }
}
