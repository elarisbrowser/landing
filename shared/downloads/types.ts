export type DownloadAsset = {
  fileName: string;
  objectKey: string;
  sizeBytes: number | null;
  sha256: string | null;
};

export type DownloadPlatform = {
  label: string;
  support: string;
  architecture: string;
  format: string;
  artifact: DownloadAsset;
  checksum: DownloadAsset;
};

export type DownloadManifest = {
  version: string;
  status: 'pending-verification' | 'verified';
  source: {
    repository: string;
    runId: number;
  };
  platforms: {
    macos: DownloadPlatform;
    linux: DownloadPlatform;
  };
};
