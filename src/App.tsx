import { AppLayout } from '@components/layout';

/**
 * Application root. Renders the top-level layout only.
 * Feature wiring (providers, loops, controllers) is intentionally deferred —
 * Session 1 establishes structure, not behavior.
 */
export function App() {
  return <AppLayout />;
}
