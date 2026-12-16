import { Queue } from "bullmq";
import IORedis from "ioredis";

export type BackgroundJobPayload =
  | { type: "REEVALUATE_HOUSEHOLD"; householdId: string }
  | { type: "REEVALUATE_SCHEME"; schemeId: string; actorId?: string }
  | { type: "SEND_NOTIFICATION_DIGEST"; userId: string };

let sharedQueue: Queue<BackgroundJobPayload> | null = null;

function getBullQueue(): Queue<BackgroundJobPayload> | null {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return null;
  if (sharedQueue) return sharedQueue;
  try {
    const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
    sharedQueue = new Queue<BackgroundJobPayload>("schemescout-jobs", {
      connection: connection as unknown as import("bullmq").ConnectionOptions,
    });
    return sharedQueue;
  } catch {
    return null;
  }
}

/**
 * Enqueues a background job in BullMQ when REDIS_URL is configured,
 * or executes the handler in-process as a deterministic fallback.
 */
export async function dispatchBackgroundJob(
  payload: BackgroundJobPayload,
  inlineHandler: () => Promise<void>
): Promise<{ mode: "bullmq" | "in-process" }> {
  const queue = getBullQueue();
  if (queue) {
    try {
      await queue.add(payload.type, payload, {
        removeOnComplete: 50,
        removeOnFail: 100,
      });
      // Also run inline when no separate worker process is attached in single-process deployments
      if (process.env.BULLMQ_EXTERNAL_WORKER !== "true") {
        await inlineHandler();
      }
      return { mode: "bullmq" };
    } catch (err) {
      console.warn("[Queue] Redis dispatch unavailable, executing in-process:", err instanceof Error ? err.message : "unknown");
    }
  }
  await inlineHandler();
  return { mode: "in-process" };
}
