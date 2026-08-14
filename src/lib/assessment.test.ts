import { describe, expect, it } from "vitest";
import { assessMove, type MoveInput } from "./assessment";

const baseline: MoveInput = {
  customerName: "Test customer",
  email: "test@example.com",
  phone: "555-0100",
  preferredContact: "email",
  moveDate: "2099-09-10",
  serviceZip: "90036",
  destinationZip: "90401",
  gallons: 75,
  waterType: "freshwater",
  condition: "sound",
  hasLivestock: true,
  builtIn: false,
  originStairs: 0,
  destinationStairs: 1,
  elevator: "no",
  destinationReady: true,
  notes: "",
  smsConsent: false,
};

describe("assessMove", () => {
  it("returns a traceable quote for a straightforward local freshwater move", () => {
    const result = assessMove(baseline);
    expect(result.decision).toBe("BOOKABLE");
    expect(result.estimate?.lowCents).toBeGreaterThan(0);
    expect(result.estimate?.highCents).toBeGreaterThan(result.estimate?.lowCents ?? 0);
    expect(result.rulesVersion).toBe("demo-v1");
  });

  it("requires specialist review for reef systems and unready destinations", () => {
    const result = assessMove({ ...baseline, waterType: "reef", destinationReady: false });
    expect(result.decision).toBe("TECH_REVIEW_REQUIRED");
    expect(result.reasons.map((item) => item.code)).toEqual(
      expect.arrayContaining(["MARINE_SYSTEM_REVIEW", "DESTINATION_NOT_READY"]),
    );
    expect(result.estimate).toBeNull();
  });

  it("does not return a bookable result for damage", () => {
    const result = assessMove({ ...baseline, condition: "damaged" });
    expect(result.decision).toBe("NOT_MOVEABLE_AS_IS");
    expect(result.reasons[0]?.code).toBe("CONDITION_DAMAGE");
  });

  it("is deterministic for identical inputs", () => {
    expect(assessMove(baseline)).toEqual(assessMove(baseline));
  });
});
