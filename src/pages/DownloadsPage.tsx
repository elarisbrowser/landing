import type { LucideIcon } from 'lucide-react';
import { Download, Laptop, Monitor, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { activeDownloadManifest } from '../../shared/downloads/active.js';
import type { DownloadPlatform } from '../../shared/downloads/types.js';
import { Animated, loadDelay } from '../motion';

type PublishedPlatform = {
  fileName: string;
  sizeBytes: number;
  checksumFileName: string;
};

type PublishedRelease = {
  version: string;
  platforms: Record<'macos' | 'linux', PublishedPlatform>;
};

function formatBytes(bytes: number | null) {
  if (bytes === null) return 'Size pending verification';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const fractionDigits = unitIndex === 0 ? 0 : 1;
  return `${value.toFixed(fractionDigits)} ${units[unitIndex]}`;
}

function PlatformCard({
  platformKey,
  platform,
  icon: Icon,
  published,
  state,
}: {
  platformKey: 'macos' | 'linux';
  platform: DownloadPlatform;
  icon: LucideIcon;
  published: PublishedPlatform | undefined;
  state: 'loading' | 'ready' | 'unavailable';
}) {
  const canDownload = state === 'ready' && published !== undefined;

  return (
    <article className="flex min-w-0 flex-col rounded-3xl border border-panel-border bg-panel p-5 text-left shadow-sm backdrop-blur-md sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-on-overlay-muted">
            {platform.label}
          </p>
          <h2 className="font-heading text-2xl font-normal tracking-tight text-on-overlay">
            {platform.format}
          </h2>
        </div>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-hairline bg-overlay text-on-overlay">
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-1 text-sm text-on-overlay/90">
        <p>{platform.support}</p>
        <p className="text-on-overlay-muted">{platform.architecture}</p>
      </div>

      <div className="mt-5 flex min-w-0 flex-col gap-1 border-t border-hairline pt-4">
        <p className="break-all text-xs text-on-overlay/90">
          {platform.artifact.fileName}
        </p>
        <p className="text-xs text-on-overlay-muted">
          {formatBytes(published?.sizeBytes ?? platform.artifact.sizeBytes)}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {canDownload ? (
          <a
            href={`/api/downloads?asset=${platformKey}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-paper px-4 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-overlay"
          >
            <Download aria-hidden="true" className="size-4" />
            Download {platform.format}
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-paper px-4 text-sm font-medium text-foreground opacity-50"
          >
            <Download aria-hidden="true" className="size-4" />
            {state === 'loading' ? 'Checking files' : 'Download unavailable'}
          </button>
        )}
        {canDownload ? (
          <a
            href={`/api/downloads?asset=${platformKey}-checksum`}
            className="rounded-lg px-2 py-2 text-xs text-on-overlay/80 underline decoration-on-overlay/40 underline-offset-4 transition-colors hover:text-on-overlay hover:decoration-on-overlay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-overlay"
          >
            SHA-256 checksum
          </a>
        ) : (
          <span className="px-2 py-2 text-xs text-on-overlay-muted">
            Checksum pending
          </span>
        )}
      </div>
      {published && (
        <span className="sr-only">
          Checksum file: {published.checksumFileName}
        </span>
      )}
    </article>
  );
}

export function DownloadsPage() {
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>(
    'loading',
  );
  const [release, setRelease] = useState<PublishedRelease | null>(null);

  useEffect(() => {
    document.title = 'Elaris alpha downloads';

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    const createdRobotsMeta = robotsMeta === null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.append(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    return () => {
      if (createdRobotsMeta) robotsMeta?.remove();
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch('/api/downloads?asset=metadata', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Downloads unavailable');
        return (await response.json()) as PublishedRelease;
      })
      .then((result) => {
        if (!active) return;
        setRelease(result);
        setState('ready');
      })
      .catch(() => {
        if (active) setState('unavailable');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-8 px-4 pt-12 pb-16 sm:px-6 sm:pt-16">
      <header className="flex max-w-xl flex-col items-center gap-3">
        <Animated
          preset="rise"
          delay={loadDelay(1)}
          className="inline-flex items-center gap-2 rounded-full border border-hairline bg-overlay px-3 py-1.5 text-xs text-on-overlay/85"
        >
          <ShieldCheck aria-hidden="true" className="size-3.5" />
          Private alpha build
        </Animated>
        <Animated
          as="h1"
          preset="rise"
          delay={loadDelay(2)}
          className="home-title font-heading text-4xl font-normal tracking-tight text-balance text-on-overlay sm:text-5xl"
        >
          Download Elaris
        </Animated>
        <Animated
          as="p"
          preset="rise"
          delay={loadDelay(3)}
          className="home-description text-base text-pretty text-on-overlay/85"
        >
          Alpha preview · {activeDownloadManifest.version}
        </Animated>
      </header>

      <Animated
        preset="rise"
        delay={loadDelay(4)}
        className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <PlatformCard
          platformKey="macos"
          platform={activeDownloadManifest.platforms.macos}
          icon={Laptop}
          published={release?.platforms.macos}
          state={state}
        />
        <PlatformCard
          platformKey="linux"
          platform={activeDownloadManifest.platforms.linux}
          icon={Monitor}
          published={release?.platforms.linux}
          state={state}
        />
      </Animated>

      <div className="flex max-w-xl flex-col gap-2 text-center text-sm text-on-overlay-muted">
        {state === 'unavailable' && (
          <p role="status">
            Downloads are not configured yet. Please check back later.
          </p>
        )}
        <p>Found a bug? Please report it in the private alpha Discord.</p>
      </div>
    </div>
  );
}
