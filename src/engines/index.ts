/**
 * Barrel for engines. Import via `@engines`.
 *
 * An "engine" is a self-contained domain module that owns pure logic for one
 * concern (gesture, puzzle, physics, render) and has no React deps.
 */
export * from './GestureEngine';
export * from './PuzzleEngine';
export * from './PhysicsEngine';
export * from './GameFlowEngine';
export * from './render';
