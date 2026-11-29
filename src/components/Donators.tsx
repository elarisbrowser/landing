import sponsors from 'virtual:sponsors';
import { donatorsCopy } from '../config/content';
import { manualSponsors, sponsorsConfig } from '../config/site';

const MAX_SHOWN = 8;

const donators = [
  ...sponsors.map((s) => ({ name: s.login, avatarUrl: s.avatarUrl })),
  ...manualSponsors.map((s) => ({ name: s.name, avatarUrl: s.avatarUrl })),
];

/** One quiet footer line: overlapping donator avatars, a label and a donate link. */
export function Donators() {
  const shown = donators.slice(0, MAX_SHOWN);

  return (
    <footer className="flex w-full max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-3 border-t border-hairline px-6 pt-8">
      {shown.length > 0 && (
        <ul className="flex -space-x-2">
          {shown.map((donator) => (
            <li key={donator.name} title={donator.name}>
              {donator.avatarUrl ? (
                <img
                  src={donator.avatarUrl}
                  alt={donator.name}
                  width={28}
                  height={28}
                  loading="lazy"
                  className="size-7 rounded-full bg-surface ring-2 ring-page"
                />
              ) : (
                <span className="flex size-7 items-center justify-center rounded-full bg-surface text-[11px] text-on-overlay ring-2 ring-page">
                  {donator.name.charAt(0)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm font-light text-on-overlay-muted">
        {donatorsCopy.label}
      </p>
      <a
        href={sponsorsConfig.href}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-light text-on-overlay underline decoration-hairline underline-offset-4 transition-colors hover:text-brand-mist hover:decoration-brand-mist focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-overlay"
      >
        {donatorsCopy.cta}
      </a>
    </footer>
  );
}
