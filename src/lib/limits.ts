/**
 * Rate and abuse limits that survive across server instances.
 *
 * The previous limiter kept its counts in a module-level Map, so on Vercel each
 * lambda instance had its own notepad and a recycled instance started blank —
 * "10 per minute" was really "10 per minute per instance until it forgets".
 * The website assistant used to be metered here too; it now runs on the BIS
 * Platform, which caps turns and conversations on its own side.
 *
 * Keys are prefixed `web:` because this Upstash store is shared with the Sofía
 * receptionist, whose keys are `session:*` and `calls:*`.
 */

/**
 * The security checker makes requests to somebody else's server, so its limit
 * is about being a good neighbour as much as about protecting BIS: a visitor
 * gets a handful of checks, not a scanning service.
 */
export const SCANS_PER_WINDOW = 5;
export const SCAN_WINDOW_SECONDS = 600;

/**
 * Emailing a report is a stricter thing than running a scan: it sends mail
 * from the BIS domain to an address a stranger typed. The scan limit protects
 * other people's servers; this one protects the sending reputation that the
 * SPF and DMARC records exist to defend.
 */
export const REPORTS_PER_WINDOW = 3;
export const REPORT_WINDOW_SECONDS = 3600;

/**
 * Opening a voice session with Sofía is the most expensive thing a stranger
 * can do on this site: it bills OpenAI Realtime audio by the minute for as
 * long as the session lives, where a chat message bills once for a handful of
 * tokens. Three an hour is more than anyone curious needs and far less than
 * anyone bored could spend.
 */
export const SOFIA_SESSIONS_PER_WINDOW = 3;
export const SOFIA_WINDOW_SECONDS = 3600;

export interface Counter {
  /** Increments `key`, setting `ttlSeconds` on first write, and returns the new count. */
  incr(key: string, ttlSeconds: number): Promise<number>;
}

export interface Limits {
  allowScan(ip: string): Promise<boolean>;
  allowReport(ip: string): Promise<boolean>;
  allowSofiaSession(ip: string): Promise<boolean>;
}

let brokenCounterLogged = false;
function logBrokenCounter(err: unknown) {
  if (brokenCounterLogged) return;
  brokenCounterLogged = true;
  console.error('[limits] counter failed with no fallback left', err);
}

/** How long to wait for the shared store before counting locally instead. */
export const STORE_TIMEOUT_MS = 1500;
/** How long to leave a failed store alone before trying it again. */
export const STORE_COOLDOWN_MS = 60_000;

/**
 * Counts in `primary`, and in `fallback` whenever `primary` cannot answer.
 *
 * In December 2026 the Upstash database behind these limits disappeared. The
 * limits that fail closed then refused every visitor, so Sofía told people who
 * had never spoken to her that they had used up their conversations. A missing
 * store is not a reason to refuse anyone: the fallback counts per server
 * instance, which is looser than the shared store but still a limit.
 *
 * After a failure the store is skipped for a minute, so an outage costs one
 * visitor a short wait rather than all of them.
 */
export function withFallback(
  primary: Counter,
  fallback: Counter,
  {
    nowMs = () => Date.now(),
    timeoutMs = STORE_TIMEOUT_MS,
    cooldownMs = STORE_COOLDOWN_MS,
  }: { nowMs?: () => number; timeoutMs?: number; cooldownMs?: number } = {},
): Counter {
  let skipUntil = 0;
  return {
    async incr(key, ttlSeconds) {
      if (nowMs() >= skipUntil) {
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          return await Promise.race([
            primary.incr(key, ttlSeconds),
            new Promise<never>((_, reject) => {
              timer = setTimeout(
                () => reject(new Error(`no answer in ${timeoutMs}ms`)),
                timeoutMs,
              );
            }),
          ]);
        } catch (err) {
          skipUntil = nowMs() + cooldownMs;
          console.error('[limits] shared store unavailable — counting on this instance only', err);
        } finally {
          clearTimeout(timer);
        }
      }
      return fallback.incr(key, ttlSeconds);
    },
  };
}

/**
 * Pure over its Counter, so the cap is testable without Redis.
 *
 * An unreachable store never gets this far: `withFallback` keeps counting
 * locally. The catch blocks below are the last resort, for a counter that
 * fails with nothing behind it. A scan is then allowed, because turning a
 * visitor away is worse than an unmetered window; the other two are refused.
 */
export function makeLimits(counter: Counter): Limits {
  return {
    async allowScan(ip) {
      try {
        const used = await counter.incr(`web:rl:scan:${ip}`, SCAN_WINDOW_SECONDS);
        return used <= SCANS_PER_WINDOW;
      } catch (err) {
        logBrokenCounter(err);
        return true;
      }
    },
    /**
     * Refused if nothing can count. Letting an unmetered number of emails
     * leave the BIS domain is how a sending reputation is lost, and the
     * visitor still has their result on screen either way.
     */
    async allowReport(ip) {
      try {
        const used = await counter.incr(`web:rl:report:${ip}`, REPORT_WINDOW_SECONDS);
        return used <= REPORTS_PER_WINDOW;
      } catch (err) {
        logBrokenCounter(err);
        return false;
      }
    },
    /**
     * Refused if nothing can count: an unmetered voice session is a bill that
     * grows by the minute for as long as someone leaves it running. The
     * platform also caps sessions per visitor and per day in its own database,
     * so this limit is the first guard and not the only one.
     */
    async allowSofiaSession(ip) {
      try {
        const used = await counter.incr(`web:rl:sofia:${ip}`, SOFIA_WINDOW_SECONDS);
        return used <= SOFIA_SESSIONS_PER_WINDOW;
      } catch (err) {
        logBrokenCounter(err);
        return false;
      }
    },
  };
}

/** Used when Redis is unconfigured (local dev, tests) or cannot be reached. */
export function createMemoryCounter(nowMs: () => number = () => Date.now()): Counter {
  const entries = new Map<string, { count: number; expiresAt: number }>();
  return {
    async incr(key, ttlSeconds) {
      const at = nowMs();
      const existing = entries.get(key);
      if (!existing || existing.expiresAt <= at) {
        entries.set(key, { count: 1, expiresAt: at + ttlSeconds * 1000 });
        return 1;
      }
      existing.count += 1;
      return existing.count;
    },
  };
}

/**
 * The shared counter, or an in-process one when no store is configured.
 *
 * Built on demand, never at module load: reading env at import time would bake
 * the "unconfigured" answer into the build, and route handlers are evaluated
 * during `next build` page-data collection where these vars do not exist.
 *
 * Accepts both env spellings. The Vercel Marketplace integration injects
 * KV_REST_API_*, while a direct Upstash project injects UPSTASH_REDIS_REST_*.
 */
export async function createCounter(): Promise<Counter> {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    console.warn('[limits] no Redis configured — using in-process counters (per-instance only)');
    return createMemoryCounter();
  }

  const { Redis } = await import('@upstash/redis');
  // One quick retry. The client's default is five with growing waits, which
  // held a visitor for over four seconds before reporting a dead store.
  const redis = new Redis({ url, token, retry: { retries: 1, backoff: () => 100 } });
  return withFallback(
    {
      async incr(key, ttlSeconds) {
        const count = await redis.incr(key);
        if (count === 1) await redis.expire(key, ttlSeconds);
        return count;
      },
    },
    createMemoryCounter(),
  );
}

let cached: Limits | undefined;
export async function getLimits(): Promise<Limits> {
  cached ??= makeLimits(await createCounter());
  return cached;
}
