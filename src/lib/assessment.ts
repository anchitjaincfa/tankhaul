export type WaterType = "freshwater" | "saltwater" | "reef";
export type Condition = "sound" | "unknown" | "damaged";
export type Decision = "BOOKABLE" | "TECH_REVIEW_REQUIRED" | "NOT_MOVEABLE_AS_IS";

export interface MoveInput {
  id?: string;
  customerName: string;
  email: string;
  phone: string;
  preferredContact: "phone" | "email";
  moveDate: string;
  serviceZip: string;
  destinationZip: string;
  gallons: number;
  waterType: WaterType;
  condition: Condition;
  hasLivestock: boolean;
  builtIn: boolean;
  originStairs: number;
  destinationStairs: number;
  elevator: "yes" | "no" | "unknown";
  destinationReady: boolean;
  notes: string;
  smsConsent: boolean;
}

export interface AssessmentReason {
  code: string;
  title: string;
  detail: string;
  remedy: string;
  severity: "review" | "stop";
}

export interface LineItem {
  label: string;
  cents: number;
}

export interface Assessment {
  rulesVersion: "demo-v1";
  decision: Decision;
  reasons: AssessmentReason[];
  estimate: { lowCents: number; highCents: number; lineItems: LineItem[] } | null;
  crew: string[];
  loadout: string[];
  waterPlan: string[];
  timeline: string[];
}

const supportedZipPrefixes = ["900", "902", "903", "904", "905", "910", "911"];

function isSupportedZip(zip: string) {
  return supportedZipPrefixes.some((prefix) => zip.trim().startsWith(prefix));
}

function wholeDaysUntil(date: string) {
  const target = new Date(`${date}T12:00:00`);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
}

function reason(
  code: string,
  title: string,
  detail: string,
  remedy: string,
  severity: AssessmentReason["severity"],
): AssessmentReason {
  return { code, title, detail, remedy, severity };
}

/**
 * The demo's only decision-maker. It is intentionally deterministic: no model
 * decides safety, bookability, or money. Thresholds are illustrative and must
 * be replaced with a trained operator's approved policy before live use.
 */
export function assessMove(input: MoveInput): Assessment {
  const stops: AssessmentReason[] = [];
  const reviews: AssessmentReason[] = [];

  if (input.condition === "damaged") {
    stops.push(
      reason(
        "CONDITION_DAMAGE",
        "Condition needs inspection first",
        "A damaged seam, crack, or unstable stand should not be treated as move-ready.",
        "Arrange a specialist inspection or repair, then submit an updated assessment.",
        "stop",
      ),
    );
  }

  if (input.gallons <= 0 || input.gallons > 500) {
    stops.push(
      reason(
        "VOLUME_OUT_OF_SCOPE",
        "Tank size is outside this demo's operating limits",
        "The submitted volume needs a custom structural and handling plan.",
        "Ask a specialist to review the tank dimensions, stand, access route, and rigging needs.",
        "stop",
      ),
    );
  }

  if (!isSupportedZip(input.serviceZip) || !isSupportedZip(input.destinationZip)) {
    reviews.push(
      reason(
        "SERVICE_AREA_REVIEW",
        "Service area requires review",
        "One or both ZIP codes are outside the Los Angeles demo service area.",
        "A dispatcher can review route feasibility and partner availability before confirming anything.",
        "review",
      ),
    );
  }

  if (input.gallons > 125) {
    reviews.push(
      reason(
        "LARGE_TANK_REVIEW",
        "Large-tank plan required",
        "Tanks above 125 gallons need confirmed dimensions, weight, access, and crew planning.",
        "Provide wide photos, dimensions, and a walkthrough of both access routes.",
        "review",
      ),
    );
  }

  if (input.waterType === "saltwater" || input.waterType === "reef") {
    reviews.push(
      reason(
        "MARINE_SYSTEM_REVIEW",
        "Marine system review required",
        "Saltwater and reef systems need a verified livestock and water-continuity protocol.",
        "An aquarium specialist must confirm holding, temperature, aeration, and destination readiness.",
        "review",
      ),
    );
  }

  if (input.builtIn) {
    reviews.push(
      reason(
        "CUSTOM_INSTALL_REVIEW",
        "Built-in or custom installation",
        "Custom cabinetry and integrated systems require an on-site assessment.",
        "Share photos of the stand, cabinetry, plumbing, and surrounding access.",
        "review",
      ),
    );
  }

  if (!input.destinationReady) {
    reviews.push(
      reason(
        "DESTINATION_NOT_READY",
        "Destination readiness is unconfirmed",
        "A safe plan cannot assume water, power, stand support, or access will be ready on arrival.",
        "Confirm destination setup and access, or request a temporary-holding plan.",
        "review",
      ),
    );
  }

  if (input.elevator === "unknown") {
    reviews.push(
      reason(
        "ELEVATOR_UNKNOWN",
        "Elevator access needs confirmation",
        "Freight-elevator availability, dimensions, and reservations affect the handling plan.",
        "Confirm the route and any building reservation requirements.",
        "review",
      ),
    );
  }

  if (input.originStairs + input.destinationStairs > 2) {
    reviews.push(
      reason(
        "ACCESS_COMPLEXITY",
        "Complex access needs a route check",
        "Multiple flights of stairs increase lift, route, and equipment requirements.",
        "Provide photos and measurements of stairs, turns, doors, and parking/loading distance.",
        "review",
      ),
    );
  }

  if (input.moveDate && wholeDaysUntil(input.moveDate) < 5) {
    reviews.push(
      reason(
        "LEAD_TIME_REVIEW",
        "Short lead time",
        "The requested date is within five days, so crew and equipment cannot be assumed available.",
        "A dispatcher will check capacity before offering a move window.",
        "review",
      ),
    );
  }

  const decision: Decision = stops.length
    ? "NOT_MOVEABLE_AS_IS"
    : reviews.length
      ? "TECH_REVIEW_REQUIRED"
      : "BOOKABLE";

  const baseCents = 59_500;
  const volumeCents = Math.max(0, input.gallons - 40) * 225;
  const stairsCents = (input.originStairs + input.destinationStairs) * 12_500;
  const livestockCents = input.hasLivestock ? 12_500 : 0;
  const lineItems: LineItem[] = [
    { label: "Local freshwater move base", cents: baseCents },
    ...(volumeCents ? [{ label: "Tank volume handling", cents: volumeCents }] : []),
    ...(stairsCents ? [{ label: "Stair and route handling", cents: stairsCents }] : []),
    ...(livestockCents ? [{ label: "Livestock continuity kit", cents: livestockCents }] : []),
  ];
  const subtotal = lineItems.reduce((sum, item) => sum + item.cents, 0);
  const estimate = decision === "BOOKABLE"
    ? { lowCents: subtotal, highCents: Math.round(subtotal * 1.18), lineItems }
    : null;

  const complexWater = input.waterType !== "freshwater" || input.hasLivestock;
  return {
    rulesVersion: "demo-v1",
    decision,
    reasons: [...stops, ...reviews],
    estimate,
    crew: input.gallons > 90 || input.originStairs + input.destinationStairs > 0
      ? ["Move lead", "Aquarium technician", "Handling technician"]
      : ["Move lead", "Aquarium technician"],
    loadout: [
      "Lidded transport containers",
      "Battery aeration kit",
      "Drain and transfer pump",
      ...(input.gallons > 90 ? ["Appliance dolly and glass protection"] : []),
      ...(input.originStairs + input.destinationStairs > 0 ? ["Stair climber and route protection"] : []),
    ],
    waterPlan: complexWater
      ? [
          "Confirm destination water, power, and temperature before dispatch.",
          "Use labeled livestock containers with aeration and monitored holding time.",
          "Document water, equipment, and restart controls at handoff.",
        ]
      : [
          "Confirm a clean, powered destination location before dispatch.",
          "Keep transport water and filtration media labeled during the move.",
          "Record condition and restart checks at handoff.",
        ],
    timeline: [
      "Arrival and route/condition check",
      "Pack livestock, water, equipment, and tank",
      "Transit with documented handoff controls",
      "Install, restart, condition check, and customer handoff",
    ],
  };
}

export const decisionLabels: Record<Decision, string> = {
  BOOKABLE: "Eligible to request a move",
  TECH_REVIEW_REQUIRED: "Specialist review required",
  NOT_MOVEABLE_AS_IS: "Not moveable as submitted",
};
