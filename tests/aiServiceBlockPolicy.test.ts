import { describe, expect, it } from "vitest";
import {
  AI_SERVICE_BLOCKED_CODE,
  getPersistableAiBlockFailure,
} from "../supabase/functions/_shared/ai-service-block-policy";

describe("AI service block policy", () => {
  it("does not refresh a persisted block when a request is rejected by the preflight check", () => {
    const cachedFailure = Object.assign(new Error("AI credits exhausted"), {
      status: 402,
      code: AI_SERVICE_BLOCKED_CODE,
    });
    expect(getPersistableAiBlockFailure(cachedFailure)).toBeNull();
  });

  it("persists a direct provider payment failure until owner recovery", () => {
    const providerFailure = Object.assign(new Error("AI credits exhausted"), { status: 402 });
    expect(getPersistableAiBlockFailure(providerFailure)).toEqual({
      status: 402,
      message: "AI credits exhausted",
    });
  });

  it("does not treat a user's Planz credit shortfall as a provider outage", () => {
    const userCreditFailure = Object.assign(new Error("insufficient_credits"), { status: 402 });
    expect(getPersistableAiBlockFailure(userCreditFailure)).toBeNull();
  });
});