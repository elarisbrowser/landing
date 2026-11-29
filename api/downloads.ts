import {
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { activeDownloadManifest } from '../shared/downloads/active.js';
import type { DownloadAsset } from '../shared/downloads/types.js';

const DOWNLOAD_URL_TTL_SECONDS = 120;
const SHA256_PATTERN = /^[a-f\d]{64}$/i;

type AssetId = 'macos' | 'macos-checksum' | 'linux' | 'linux-checksum';

function getStorageConfig() {
  const bucket = process.env.ALPHA_DOWNLOAD_BUCKET;
  const region = process.env.ALPHA_DOWNLOAD_REGION;
  const accessKeyId = process.env.ALPHA_DOWNLOAD_ACCESS_KEY_ID;
  const secretAccessKey = process.env.ALPHA_DOWNLOAD_SECRET_ACCESS_KEY;

  if (
    process.env.ALPHA_DOWNLOADS_ENABLED !== 'true' ||
    !bucket ||
    !region ||
    !accessKeyId ||
    !secretAccessKey
  ) {
    return null;
  }

  const endpoint = process.env.ALPHA_DOWNLOAD_ENDPOINT;
  const client = new S3Client({
    region,
    ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
    credentials: { accessKeyId, secretAccessKey },
  });

  return { bucket, client };
}

function isVerifiedAsset(asset: DownloadAsset) {
  return (
    Number.isSafeInteger(asset.sizeBytes) &&
    (asset.sizeBytes ?? 0) > 0 &&
    typeof asset.sha256 === 'string' &&
    SHA256_PATTERN.test(asset.sha256)
  );
}

function digestFromS3(value: string | undefined) {
  if (!value) return null;
  return Buffer.from(value, 'base64').toString('hex').toLowerCase();
}

async function objectMatchesManifest(
  client: S3Client,
  bucket: string,
  asset: DownloadAsset,
) {
  if (!isVerifiedAsset(asset)) return false;

  const response = await client.send(
    new HeadObjectCommand({
      Bucket: bucket,
      Key: asset.objectKey,
      ChecksumMode: 'ENABLED',
    }),
  );

  return (
    response.ChecksumType === 'FULL_OBJECT' &&
    response.ContentLength === asset.sizeBytes &&
    digestFromS3(response.ChecksumSHA256) === asset.sha256?.toLowerCase()
  );
}

function setPrivateResponseHeaders(response: VercelResponse) {
  response.setHeader('Cache-Control', 'private, no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
}

function unavailable(response: VercelResponse) {
  setPrivateResponseHeaders(response);
  response.status(503).json({
    error: 'downloads_unavailable',
    message: 'Downloads are not available yet.',
  });
}

function getAssets() {
  return {
    macos: activeDownloadManifest.platforms.macos.artifact,
    'macos-checksum': activeDownloadManifest.platforms.macos.checksum,
    linux: activeDownloadManifest.platforms.linux.artifact,
    'linux-checksum': activeDownloadManifest.platforms.linux.checksum,
  } satisfies Record<AssetId, DownloadAsset>;
}

async function handleMetadata(
  response: VercelResponse,
  client: S3Client,
  bucket: string,
) {
  if (activeDownloadManifest.status !== 'verified') {
    unavailable(response);
    return;
  }

  const assets = getAssets();
  const verified = await Promise.all(
    Object.values(assets).map((asset) =>
      objectMatchesManifest(client, bucket, asset),
    ),
  );

  if (verified.some((matches) => !matches)) {
    unavailable(response);
    return;
  }

  setPrivateResponseHeaders(response);
  response.status(200).json({
    version: activeDownloadManifest.version,
    platforms: {
      macos: {
        fileName: assets.macos.fileName,
        sizeBytes: assets.macos.sizeBytes,
        checksumFileName: assets['macos-checksum'].fileName,
      },
      linux: {
        fileName: assets.linux.fileName,
        sizeBytes: assets.linux.sizeBytes,
        checksumFileName: assets['linux-checksum'].fileName,
      },
    },
  });
}

async function handleAsset(
  response: VercelResponse,
  client: S3Client,
  bucket: string,
  assetId: AssetId,
) {
  if (activeDownloadManifest.status !== 'verified') {
    unavailable(response);
    return;
  }

  const asset = getAssets()[assetId];
  if (!(await objectMatchesManifest(client, bucket, asset))) {
    unavailable(response);
    return;
  }

  const fileName = asset.fileName;
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: asset.objectKey,
    ResponseContentType: assetId.endsWith('-checksum')
      ? 'text/plain; charset=utf-8'
      : assetId === 'macos'
        ? 'application/x-apple-diskimage'
        : 'application/octet-stream',
    ResponseContentDisposition: `attachment; filename="${fileName}"`,
  });
  const url = await getSignedUrl(client, command, {
    expiresIn: DOWNLOAD_URL_TTL_SECONDS,
  });

  setPrivateResponseHeaders(response);
  response.redirect(302, url);
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
) {
  setPrivateResponseHeaders(response);

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    response.status(405).end();
    return;
  }

  const storage = getStorageConfig();
  if (!storage) {
    unavailable(response);
    return;
  }

  const assetId = request.query.asset;
  if (assetId === 'metadata') {
    await handleMetadata(response, storage.client, storage.bucket);
    return;
  }

  if (typeof assetId !== 'string' || !Object.hasOwn(getAssets(), assetId)) {
    response.status(404).json({ error: 'unknown_download' });
    return;
  }

  await handleAsset(
    response,
    storage.client,
    storage.bucket,
    assetId as AssetId,
  );
}
