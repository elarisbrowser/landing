import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { Spinner } from '@/components/ui/spinner';
import {
  alphaAgreements,
  alphaCopy,
  alphaQuestions,
  alphaTextFields,
} from '../../config/alpha';
import { useAlphaApplication } from '../../hooks/useAlphaApplication';
import { useMeasuredHeight } from '../../hooks/useMeasuredHeight';
import { ALPHA_MOTION } from '../../motion';
import { AlphaSuccess } from './AlphaSuccess';
import { ChoiceGroup } from './ChoiceGroup';
import { TextField } from './Field';

const { firstName, email, discord, xHandle, notes } = alphaTextFields;

/** Titled groups of form rows; the headings are presentation only. */
const sections = [
  {
    key: 'contact',
    title: alphaCopy.sections.contact,
    rows: (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField {...firstName} required />
          <TextField {...email} type="email" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField {...discord} required />
          <TextField {...xHandle} prefix="@" />
        </div>
      </>
    ),
  },
  {
    key: 'setup',
    title: alphaCopy.sections.setup,
    rows: (
      <>
        <ChoiceGroup question={alphaQuestions.os} />
        <ChoiceGroup question={alphaQuestions.currentBrowser} />
      </>
    ),
  },
  {
    key: 'testing',
    title: alphaCopy.sections.testing,
    rows: (
      <>
        <ChoiceGroup question={alphaQuestions.testFirst} />
        <ChoiceGroup question={alphaQuestions.contribution} />
        <TextField {...notes} multiline rows={2} />
      </>
    ),
  },
  {
    key: 'agreements',
    title: alphaCopy.sections.agreements,
    rows: (
      <fieldset className="alpha-agreements">
        <legend className="sr-only">{alphaCopy.agreementsLabel}</legend>
        {alphaAgreements.map((agreement) => (
          <label key={agreement} className="alpha-check">
            {/* Unnamed: required to submit, but not sent with the application. */}
            <input type="checkbox" required />
            <span>{agreement}</span>
          </label>
        ))}
      </fieldset>
    ),
  },
];

export function AlphaForm() {
  const shouldReduceMotion = useReducedMotion();
  const { state, submit } = useAlphaApplication();
  const [contentRef, height] = useMeasuredHeight<HTMLDivElement>();
  const cardRef = useRef<HTMLDivElement>(null);
  const isSuccess = state === 'success';
  const isSubmitting = state === 'submitting';

  // The card shrinks a lot on success; bring its top back into view.
  useEffect(() => {
    const card = cardRef.current;
    if (!isSuccess || !card) return;
    const top = card.getBoundingClientRect().top;
    if (top >= 0) return;
    window.scrollTo({
      top: top + window.scrollY - 96,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  }, [isSuccess, shouldReduceMotion]);

  return (
    <motion.div
      ref={cardRef}
      initial={false}
      animate={{ height }}
      transition={shouldReduceMotion ? { duration: 0 } : ALPHA_MOTION.resize}
      className="alpha-card w-full max-w-xl overflow-hidden text-left text-on-overlay"
    >
      <div ref={contentRef} className="alpha-card-content">
        <AnimatePresence mode="popLayout" initial={false}>
          {isSuccess ? (
            <motion.div key="success">
              <AlphaSuccess />
            </motion.div>
          ) : (
            <motion.form
              key="form"
              aria-label="Elaris alpha application"
              onSubmit={submit}
              exit={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, scale: 0.98, filter: 'blur(8px)' }
              }
              transition={ALPHA_MOTION.exit}
              className="flex origin-top flex-col gap-5"
            >
              <fieldset
                disabled={isSubmitting}
                className="flex flex-col transition-opacity disabled:opacity-60"
              >
                {sections.map((section) => (
                  <section key={section.key} className="alpha-section">
                    <h2 className="alpha-section-title">{section.title}</h2>
                    {section.rows}
                  </section>
                ))}
              </fieldset>
              <div className="flex flex-col items-stretch gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="alpha-submit"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={isSubmitting ? 'submitting' : 'idle'}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
                      className="inline-flex items-center gap-2"
                    >
                      {isSubmitting && (
                        <Spinner className="size-4" aria-hidden="true" />
                      )}
                      {isSubmitting ? alphaCopy.submitting : alphaCopy.submit}
                    </motion.span>
                  </AnimatePresence>
                </button>
                <p className="text-center text-xs leading-relaxed text-on-overlay-muted">
                  {alphaCopy.privacyNotice}
                </p>
                {state === 'error' && (
                  <p
                    role="alert"
                    className="text-center text-sm text-destructive"
                  >
                    {alphaCopy.error}
                  </p>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
