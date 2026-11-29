import alphaOne from './releases/v0.1.0-alpha.1.json' with { type: 'json' };
import type { DownloadManifest } from './types.js';

/** Update this pointer only after a versioned manifest is verified and uploaded. */
export const activeDownloadManifest = alphaOne as DownloadManifest;
