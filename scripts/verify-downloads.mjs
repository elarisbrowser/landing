import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

const files = [
  'Elaris-v0.1.0-alpha.1-macos-arm64.dmg',
  'Elaris-v0.1.0-alpha.1-linux-x86_64.AppImage',
];
const directory = process.argv.slice(2).find((argument) => argument !== '--');

if (!directory) {
  console.error('Usage: bun run downloads:verify -- <artifact-directory>');
  process.exit(2);
}

async function sha256(filePath) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(filePath)) hash.update(chunk);
  return hash.digest('hex');
}

async function inspectArtifact(fileName) {
  const artifactPath = join(resolve(directory), fileName);
  const checksumPath = `${artifactPath}.sha256`;
  const checksumText = (await readFile(checksumPath, 'utf8')).trim();
  const entries = checksumText.split(/\r?\n/).filter(Boolean);

  if (entries.length !== 1) {
    throw new Error(
      `${basename(checksumPath)} must contain exactly one SHA-256 entry`,
    );
  }

  const match = entries[0].match(/^([a-f\d]{64})(?:\s+\*?(.+))?$/i);
  if (!match)
    throw new Error(`${basename(checksumPath)} is not a SHA-256 checksum file`);
  if (match[2] && basename(match[2].trim()) !== fileName) {
    throw new Error(`${basename(checksumPath)} names a different artifact`);
  }

  const [actualHash, checksumFileHash] = await Promise.all([
    sha256(artifactPath),
    sha256(checksumPath),
  ]);
  if (actualHash !== match[1].toLowerCase()) {
    throw new Error(`Checksum mismatch for ${fileName}`);
  }

  const [artifact, checksum] = await Promise.all([
    stat(artifactPath),
    stat(checksumPath),
  ]);
  return {
    fileName,
    sizeBytes: artifact.size,
    sha256: actualHash,
    sha256Base64: Buffer.from(actualHash, 'hex').toString('base64'),
    checksumFileName: basename(checksumPath),
    checksumSizeBytes: checksum.size,
    checksumSha256: checksumFileHash,
    checksumSha256Base64: Buffer.from(checksumFileHash, 'hex').toString(
      'base64',
    ),
  };
}

try {
  const results = await Promise.all(files.map(inspectArtifact));
  console.log(
    JSON.stringify({ version: 'v0.1.0-alpha.1', files: results }, null, 2),
  );
} catch (error) {
  console.error(
    error instanceof Error ? error.message : 'Artifact verification failed',
  );
  process.exit(1);
}
