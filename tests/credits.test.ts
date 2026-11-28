import { describe, it, expect } from "vitest";
import { applySpend, DAILY_CREDITS, PLANS, CREDIT_COSTS, SIGNUP_WELCOME_CREDITS } from "../src/lib/credits";

describe("credits", () => {
  it("gives 5 daily credits", () => expect(DAILY_CREDITS).toBe(5));
  it("grants 100 one-time welcome credits to new accounts", () => expect(SIGNUP_WELCOME_CREDITS).toBe(100));
  it("Pro costs $20 with 100 monthly credits", () => {
    expect(PLANS.pro.price).toBe(20);
    expect(PLANS.pro.monthlyCredits).toBe(100);
  });
  it("spends daily, monthly, welcome, then top-up", () => {
    expect(applySpend({ daily: 5, monthly: 3, welcome: 1, topup: 10 }, CREDIT_COSTS.convene)).toEqual({ daily: 0, monthly: 0, welcome: 0, topup: 9 });
  });
  it("blocks when balance is too low", () => {
    expect(applySpend({ daily: 4, monthly: 0, welcome: 0, topup: 0 }, CREDIT_COSTS.stress_test)).toBeNull();
  });
});
