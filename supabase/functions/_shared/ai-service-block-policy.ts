export const AI_SERVICE_BLOCKED_CODE = "ai_service_blocked";

export interface PersistableAiBlockFailure {
  status: number;
  message: string;
}

export function getPersistableAiBlockFailure(error: unknown): PersistableAiBlockFailure | null {
  if (!error || typeof error !== "object") return null;

  const failure = error as { status?: number; statusCode?: number; code?: string; message?: string };
  if (failure.code === AI_SERVICE_BLOCKED_CODE) return null;

  const status = failure.status ?? failure.statusCode;
  const message = typeof failure.message === "string" ? failure.message : "AI unavailable";
  const userOrScopeError = /insufficient_credits|Not enough Planz|workspace access|Business access|Proposal/i.test(message);

  if (![401, 402, 403, 404].includes(status ?? 0) || userOrScopeError) return null;
  return { status: status ?? 0, message: message.slice(0, 1500) };
}