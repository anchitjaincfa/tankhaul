import { assessMove, type Assessment, type MoveInput } from "./assessment";

export type LeadStage = "New" | "Review required" | "Planned" | "Move day" | "Completed";

export interface DemoLead extends MoveInput {
  id: string;
  createdAt: string;
  stage: LeadStage;
  internalNote: string;
  assessment: Assessment;
  protocol: Record<string, boolean>;
}

function makeLead(
  id: string,
  stage: LeadStage,
  input: Omit<DemoLead, "id" | "stage" | "assessment" | "protocol" | "internalNote">,
  internalNote: string,
  protocol: Record<string, boolean> = {},
): DemoLead {
  const assessment = assessMove(input);
  return { ...input, id, stage, internalNote, assessment, protocol };
}

export function seedLeads(): DemoLead[] {
  return [
    makeLead(
      "TH-1048",
      "Planned",
      {
        customerName: "Jordan Kim",
        email: "jordan@example.test",
        phone: "(323) 555-0148",
        preferredContact: "phone",
        moveDate: "2026-09-12",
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
        notes: "Two fish and established filter media. Customer has a new stand in place.",
        smsConsent: true,
        createdAt: "2026-08-14T17:10:00.000Z",
      },
      "Route photos verified. Hold crew and container kit; do not treat this as a confirmed live booking.",
    ),
    makeLead(
      "TH-1047",
      "Review required",
      {
        customerName: "Maya Patel",
        email: "maya@example.test",
        phone: "(310) 555-0193",
        preferredContact: "email",
        moveDate: "2026-09-05",
        serviceZip: "90291",
        destinationZip: "90017",
        gallons: 180,
        waterType: "reef",
        condition: "sound",
        hasLivestock: true,
        builtIn: false,
        originStairs: 0,
        destinationStairs: 0,
        elevator: "unknown",
        destinationReady: false,
        notes: "Freight elevator may require a building reservation. Destination water is not prepared.",
        smsConsent: false,
        createdAt: "2026-08-14T16:03:00.000Z",
      },
      "Request elevator dimensions/reservation, destination readiness date, photos, and livestock plan before quoting.",
    ),
    makeLead(
      "TH-1046",
      "Review required",
      {
        customerName: "Casey Morgan",
        email: "casey@example.test",
        phone: "(818) 555-0116",
        preferredContact: "phone",
        moveDate: "2026-09-20",
        serviceZip: "91101",
        destinationZip: "91006",
        gallons: 95,
        waterType: "freshwater",
        condition: "damaged",
        hasLivestock: false,
        builtIn: false,
        originStairs: 1,
        destinationStairs: 0,
        elevator: "no",
        destinationReady: true,
        notes: "Customer reported a damp seam on the left rear corner.",
        smsConsent: false,
        createdAt: "2026-08-13T19:42:00.000Z",
      },
      "Do not schedule. Refer for inspection/repair and request an updated condition assessment.",
    ),
    makeLead(
      "TH-1045",
      "Completed",
      {
        customerName: "Avery Rivera",
        email: "avery@example.test",
        phone: "(424) 555-0187",
        preferredContact: "email",
        moveDate: "2026-08-11",
        serviceZip: "90403",
        destinationZip: "90025",
        gallons: 55,
        waterType: "freshwater",
        condition: "sound",
        hasLivestock: true,
        builtIn: false,
        originStairs: 0,
        destinationStairs: 0,
        elevator: "no",
        destinationReady: true,
        notes: "Completed demo record. Departure temperature check was logged late.",
        smsConsent: false,
        createdAt: "2026-08-10T15:30:00.000Z",
      },
      "Completed with a critical-control exception. Documentation requires dispatch review; this is not an assurance determination.",
      { arrive: true, condition: true, pack: true, depart: false, install: true, handoff: true },
    ),
  ];
}
