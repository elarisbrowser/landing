import {
  type MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { useRef, useState } from 'react';
import { roadmap } from '../../config/content';
import { ROADMAP_MOTION } from '../../motion';

const STAGE_COUNT = roadmap.stages.length;

function Stage({
  name,
  note,
  index,
  progress,
}: {
  name: string;
  note: string;
  index: number;
  progress: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const threshold = index / (STAGE_COUNT - 1);
  const [passed, setPassed] = useState(() => progress.get() >= threshold);
  useMotionValueEvent(progress, 'change', (value) =>
    setPassed(value >= threshold - 0.001),
  );
  const reached = reduce || passed;
  const isCurrent = index === roadmap.current;
  const isLeft = index % 2 === 0;

  return (
    <li
      aria-current={isCurrent ? 'step' : undefined}
      className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-6 sm:gap-x-10"
    >
      <div
        className={`relative row-start-1 ${isLeft ? 'col-start-1 text-right' : 'col-start-3 text-left'}`}
      >
        <motion.p
          className="font-heading text-2xl tracking-tight text-on-overlay sm:text-4xl"
          animate={{ opacity: reached ? 1 : 0.3 }}
          transition={ROADMAP_MOTION.light}
        >
          {name}
        </motion.p>
        <motion.p
          className="absolute inset-x-0 top-full mt-2 text-sm font-light text-on-overlay-muted"
          animate={{ opacity: reached ? 1 : 0.4 }}
          transition={ROADMAP_MOTION.light}
        >
          {note}
        </motion.p>
      </div>
      <motion.span
        aria-hidden="true"
        className="relative z-10 col-start-2 row-start-1 size-3 shrink-0 rounded-full border border-on-overlay-muted bg-page"
        animate={
          reached
            ? {
                scale: 1.25,
                backgroundColor: 'var(--color-brand-sky)',
                borderColor: 'var(--color-brand-sky)',
              }
            : {
                scale: 1,
                backgroundColor: 'var(--color-page)',
                borderColor: 'var(--color-on-overlay-muted)',
              }
        }
        transition={ROADMAP_MOTION.light}
      />
    </li>
  );
}

/** Tall vertical timeline: the rail fills as you scroll and each stage lights when reached. */
export function Roadmap() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ROADMAP_MOTION.offset,
  });

  return (
    <section
      aria-labelledby="roadmap-heading"
      className="flex w-full max-w-3xl flex-col items-center gap-16 px-6"
    >
      <h2
        id="roadmap-heading"
        className="text-xs font-light tracking-[0.2em] text-on-overlay-muted uppercase"
      >
        {roadmap.title}
      </h2>
      <ol
        ref={ref}
        className="relative flex w-full flex-col gap-[clamp(9rem,28svh,18rem)]"
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-4 left-1/2 w-px -translate-x-1/2 sm:inset-y-5 bg-hairline"
        />
        <motion.span
          aria-hidden="true"
          className="absolute inset-y-4 left-1/2 w-px origin-top sm:inset-y-5 -translate-x-1/2 bg-brand-sky"
          style={{ scaleY: reduce ? 1 : scrollYProgress }}
        />
        {roadmap.stages.map(({ name, note }, index) => (
          <Stage
            key={name}
            name={name}
            note={note}
            index={index}
            progress={scrollYProgress}
          />
        ))}
      </ol>
    </section>
  );
}
