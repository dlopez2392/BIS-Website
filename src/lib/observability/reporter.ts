import { makeReporter, throttleWith, type Reporter } from './report';
import { createCounter } from '@/lib/limits';

/**
 * The wired reporter. Built on demand rather than at module load for the same
 * reason `getLimits()` is: route modules are evaluated during `next build`
 * page-data collection, where none of these env vars exist.
 */
let cached: Reporter | undefined;

export async function getReporter(): Promise<Reporter> {
  if (cached) return cached;

  cached = makeReporter({
    now: () => new Date(),
    log: (line) => console.error(line),
    shouldAlert: throttleWith(await createCounter()),
    // Imported lazily so a build without RESEND_API_KEY still collects page data.
    sendAlert: async (subject, body) => {
      const { sendOperationalAlert } = await import('@/lib/email/resend');
      await sendOperationalAlert(subject, body);
    },
  });
  return cached;
}

/** Convenience for call sites that have nothing to do with the result. */
export async function report(input: Parameters<Reporter['report']>[0]): Promise<void> {
  const reporter = await getReporter();
  await reporter.report(input);
}
