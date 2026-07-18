/**
 * Barrel for services. Import via `@services`.
 *
 * A "service" wraps an external/browser capability (camera, MediaPipe model,
 * canvas/image processing, file download) behind a small, framework-agnostic
 * interface.
 */
export * from './camera';
export * from './mediapipe';
export * from './ScreenshotService';
export * from './ImageProcessingService';
export * from './StorageService';
export * from './DownloadService';
