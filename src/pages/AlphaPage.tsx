import { AlphaForm } from '../components/alpha/AlphaForm';
import { alphaCopy } from '../config/alpha';
import { Animated, loadDelay } from '../motion';

export function AlphaPage() {
  return (
    <div className="flex w-full flex-col items-center gap-8 px-4 pt-12 pb-20 sm:px-6 sm:pt-16">
      <header className="flex max-w-md flex-col items-center gap-3">
        <Animated
          as="h1"
          preset="rise"
          delay={loadDelay(1)}
          className="home-title font-heading text-4xl font-normal tracking-tight text-balance text-on-overlay sm:text-5xl"
        >
          {alphaCopy.title}
        </Animated>
        <Animated
          as="p"
          preset="rise"
          delay={loadDelay(2)}
          className="home-description text-base text-pretty text-on-overlay/90"
        >
          {alphaCopy.description}
        </Animated>
      </header>
      <Animated preset="rise" delay={loadDelay(3)} className="w-full max-w-xl">
        <AlphaForm />
      </Animated>
    </div>
  );
}
