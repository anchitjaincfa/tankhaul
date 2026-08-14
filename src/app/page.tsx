"use client";

import { useEffect, useMemo, useState } from "react";
import {
  assessMove,
  decisionLabels,
  type Assessment,
  type Decision,
  type MoveInput,
} from "@/lib/assessment";
import { seedLeads, type DemoLead, type LeadStage } from "@/lib/demo-data";

type View = "landing" | "intake" | "result" | "ops";
type OpsTab = "queue" | "plan" | "move-day";

const storageKey = "tankhaul-demo-v1";

const initialForm: MoveInput = {
  customerName: "",
  email: "",
  phone: "",
  preferredContact: "email",
  moveDate: "",
  serviceZip: "90036",
  destinationZip: "",
  gallons: 75,
  waterType: "freshwater",
  condition: "sound",
  hasLivestock: true,
  builtIn: false,
  originStairs: 0,
  destinationStairs: 0,
  elevator: "no",
  destinationReady: false,
  notes: "",
  smsConsent: false,
};

const stages: LeadStage[] = ["New", "Review required", "Planned", "Move day", "Completed"];
const protocolSteps = [
  ["arrive", "Arrive and confirm the route"],
  ["condition", "Capture initial condition"],
  ["pack", "Pack and secure system"],
  ["depart", "Log departure control"],
  ["install", "Install and restart"],
  ["handoff", "Final condition and handoff"],
] as const;

function money(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function decisionClass(decision: Decision) {
  return {
    BOOKABLE: "status status-bookable",
    TECH_REVIEW_REQUIRED: "status status-review",
    NOT_MOVEABLE_AS_IS: "status status-stop",
  }[decision];
}

function decisionMessage(decision: Decision) {
  return {
    BOOKABLE:
      "Your details fit the demo's straightforward local-move rules. A human still reviews every request before a move is confirmed.",
    TECH_REVIEW_REQUIRED:
      "A specialist needs to check the highlighted details. No booking, availability, or final price is being promised here.",
    NOT_MOVEABLE_AS_IS:
      "The condition provided needs a repair or specialist inspection before a move can be considered.",
  }[decision];
}

function emptyAssessment(): Assessment {
  return assessMove(initialForm);
}

export default function Home() {
  const [view, setView] = useState<View>("landing");
  const [intakeStep, setIntakeStep] = useState(0);
  const [form, setForm] = useState<MoveInput>(initialForm);
  const [leads, setLeads] = useState<DemoLead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState("TH-1048");
  const [opsTab, setOpsTab] = useState<OpsTab>("queue");
  const [submitted, setSubmitted] = useState<DemoLead | null>(null);
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      const stored = saved ? (JSON.parse(saved) as DemoLead[]) : null;
      const next = stored?.length ? stored : seedLeads();
      setLeads(next);
      setSelectedLeadId(next[0]?.id ?? "");
    } catch {
      const next = seedLeads();
      setLeads(next);
      setSelectedLeadId(next[0]?.id ?? "");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(storageKey, JSON.stringify(leads));
  }, [hydrated, leads]);

  const liveAssessment = useMemo(() => assessMove(form), [form]);
  const selected = leads.find((lead) => lead.id === selectedLeadId) ?? leads[0] ?? null;
  const bookableCount = leads.filter((lead) => lead.assessment.decision === "BOOKABLE").length;
  const reviewCount = leads.filter((lead) => lead.assessment.decision === "TECH_REVIEW_REQUIRED").length;

  function update<K extends keyof MoveInput>(key: K, value: MoveInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startIntake() {
    setSubmitted(null);
    setIntakeStep(0);
    setView("intake");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function validateCurrentStep() {
    if (intakeStep === 0) return Boolean(form.customerName && form.email && form.phone && form.moveDate);
    if (intakeStep === 1) return form.gallons > 0;
    if (intakeStep === 2) return Boolean(form.serviceZip && form.destinationZip);
    return true;
  }

  function submitAssessment() {
    const assessment = assessMove(form);
    const record: DemoLead = {
      ...form,
      id: `TH-${1050 + leads.length}`,
      createdAt: new Date().toISOString(),
      stage: assessment.decision === "BOOKABLE" ? "New" : "Review required",
      internalNote: photoNames.length
        ? `Demo route-photo names recorded: ${photoNames.join(", ")}.`
        : "New browser-only demo request. Ask for route photos during human review.",
      assessment,
      protocol: {},
    };
    setLeads((current) => [record, ...current]);
    setSelectedLeadId(record.id);
    setSubmitted(record);
    setView("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateLead(id: string, patch: Partial<DemoLead>) {
    setLeads((current) => current.map((lead) => (lead.id === id ? { ...lead, ...patch } : lead)));
  }

  function resetDemo() {
    const next = seedLeads();
    setLeads(next);
    setSelectedLeadId(next[0]?.id ?? "");
    setSubmitted(null);
    setForm(initialForm);
    setPhotoNames([]);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <main>
      <header className="site-header">
        <button className="brand" onClick={() => setView("landing")} aria-label="TankHaul home">
          <span className="brand-mark">TH</span>
          <span>
            <strong>TankHaul</strong>
            <small>Move planning, demonstrated</small>
          </span>
        </button>
        <nav aria-label="Primary navigation">
          <button className={view === "landing" ? "nav-active" : ""} onClick={() => setView("landing")}>How it works</button>
          <button onClick={startIntake}>Start assessment</button>
          <button className={view === "ops" ? "nav-active" : ""} onClick={() => setView("ops")}>Operations demo</button>
        </nav>
        <button className="button button-compact" onClick={startIntake}>Request assessment</button>
      </header>

      <div className="demo-banner" role="note">
        <span aria-hidden="true">●</span>
        <p><strong>Demo workspace.</strong> Scenarios are fictional and saved only in this browser. It does not take bookings, payments, or send messages.</p>
        <button onClick={resetDemo}>Reset demo data</button>
      </div>

      {view === "landing" && (
        <section className="landing">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Los Angeles pilot · aquarium move planning</p>
              <h1>Move the whole aquarium—not just the glass.</h1>
              <p className="hero-lede">
                Tell us about the tank, livestock, water, and access. TankHaul turns those details into a
                clear move plan or tells you exactly what needs specialist review.
              </p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={startIntake}>Start a move assessment <span aria-hidden="true">→</span></button>
                <button className="button button-ghost" onClick={() => setView("ops")}>Explore operations demo</button>
              </div>
              <div className="hero-promise">
                <span className="check">✓</span><span>Assessment before confirmation</span>
                <span className="check">✓</span><span>Documented handling plan</span>
                <span className="check">✓</span><span>No survival or insurance claims</span>
              </div>
            </div>
            <div className="hero-card">
              <div className="tank-illustration" aria-hidden="true">
                <span className="bubble bubble-one" />
                <span className="bubble bubble-two" />
                <span className="fish fish-one">◒</span>
                <span className="fish fish-two">◓</span>
                <span className="seaweed seaweed-one">⌇</span>
                <span className="seaweed seaweed-two">⌇</span>
              </div>
              <div className="hero-card-caption">
                <span className="status status-bookable">Example plan</span>
                <h2>75-gallon local freshwater move</h2>
                <p>Route check · 3-person crew · labeled transport kit · handoff record</p>
              </div>
            </div>
          </div>

          <section className="proof-strip" aria-label="What TankHaul assesses">
            <div><strong>1</strong><span>Tank and condition</span></div>
            <div><strong>2</strong><span>Water and livestock</span></div>
            <div><strong>3</strong><span>Access and route</span></div>
            <div><strong>4</strong><span>Destination readiness</span></div>
          </section>

          <section className="section-grid section-intro">
            <div>
              <p className="eyebrow">One clear answer, not a generic quote</p>
              <h2>Every result is explainable.</h2>
            </div>
            <p>
              The demo uses a deterministic ruleset—not AI—to make its initial disposition. Change a detail,
              and the outcome, reasons, crew, loadout, water plan, timeline, and any estimate update together.
            </p>
          </section>

          <section className="decision-grid">
            <article className="decision-card decision-card-bookable">
              <span className="card-index">01</span>
              <span className="status status-bookable">Eligible to request</span>
              <h3>Straightforward local move</h3>
              <p>A qualified request can receive a transparent planning range. A person still checks it before it is scheduled.</p>
            </article>
            <article className="decision-card decision-card-review">
              <span className="card-index">02</span>
              <span className="status status-review">Review required</span>
              <h3>Details that change the plan</h3>
              <p>Reef systems, heavy tanks, uncertain access, or an unready destination trigger a concrete follow-up list.</p>
            </article>
            <article className="decision-card decision-card-stop">
              <span className="card-index">03</span>
              <span className="status status-stop">Pause and remedy</span>
              <h3>Not moveable as submitted</h3>
              <p>A visible condition issue is never papered over with a price. The path forward is inspection or repair.</p>
            </article>
          </section>

          <section className="process-section">
            <div className="process-heading">
              <p className="eyebrow">A sensible operating sequence</p>
              <h2>Assess. Plan. Document.</h2>
            </div>
            <ol className="process-list">
              <li><span>01</span><div><h3>Tell us the facts</h3><p>Share volume, water type, current condition, access, timing, and destination readiness.</p></div></li>
              <li><span>02</span><div><h3>See what changes the move</h3><p>The assessment shows a bookability disposition and exact reasons without pretending every request is quoteable.</p></div></li>
              <li><span>03</span><div><h3>Give operators one source of truth</h3><p>The operations view keeps crew, containers, water controls, and the move-day protocol in the same job record.</p></div></li>
            </ol>
          </section>

          <section className="final-cta">
            <div>
              <p className="eyebrow">Try the working demo</p>
              <h2>Start with the aquarium—not a guess.</h2>
              <p>It takes a few minutes to create a fictional request and inspect the exact plan it generates.</p>
            </div>
            <button className="button button-light" onClick={startIntake}>Build a move assessment <span aria-hidden="true">→</span></button>
          </section>
        </section>
      )}

      {view === "intake" && (
        <section className="app-shell">
          <div className="intake-heading">
            <button className="back-link" onClick={() => setView("landing")}>← Back to overview</button>
            <p className="eyebrow">Guided assessment · step {intakeStep + 1} of 4</p>
            <h1>Plan the move from the details that matter.</h1>
            <p>This is a browser-only demo. It does not contact a real mover or create a booking.</p>
          </div>
          <div className="intake-layout">
            <aside className="stepper" aria-label="Assessment steps">
              {["Contact and timing", "Aquarium system", "Access and readiness", "Review your plan"].map((step, index) => (
                <button key={step} className={index === intakeStep ? "step-active" : index < intakeStep ? "step-complete" : ""} onClick={() => index < intakeStep && setIntakeStep(index)}>
                  <span>{index < intakeStep ? "✓" : index + 1}</span>{step}
                </button>
              ))}
            </aside>
            <div className="form-panel">
              {intakeStep === 0 && <ContactStep form={form} update={update} />}
              {intakeStep === 1 && <AquariumStep form={form} update={update} photoNames={photoNames} setPhotoNames={setPhotoNames} />}
              {intakeStep === 2 && <AccessStep form={form} update={update} />}
              {intakeStep === 3 && <ReviewStep assessment={liveAssessment} form={form} />}
              <div className="form-actions">
                <button className="button button-ghost" onClick={() => intakeStep > 0 ? setIntakeStep((step) => step - 1) : setView("landing")}>
                  {intakeStep ? "Back" : "Cancel"}
                </button>
                {intakeStep < 3 ? (
                  <button className="button button-primary" disabled={!validateCurrentStep()} onClick={() => setIntakeStep((step) => step + 1)}>Continue →</button>
                ) : (
                  <button className="button button-primary" onClick={submitAssessment}>Save demo assessment →</button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "result" && submitted && <ResultView lead={submitted} onOps={() => setView("ops")} onRestart={startIntake} />}

      {view === "ops" && (
        <section className="ops-shell">
          <div className="ops-heading">
            <div>
              <p className="eyebrow">Harbor Aquatics · fictional tenant</p>
              <h1>Operations workspace</h1>
              <p>Seeded scenarios and new demo assessments stay in this browser until reset.</p>
            </div>
            <div className="ops-metrics">
              <Metric label="Open assessments" value={String(leads.filter((lead) => lead.stage !== "Completed").length)} />
              <Metric label="Eligible requests" value={String(bookableCount)} />
              <Metric label="Specialist reviews" value={String(reviewCount)} tone="amber" />
            </div>
          </div>
          <div className="ops-tabs" role="tablist" aria-label="Operations sections">
            <button className={opsTab === "queue" ? "ops-tab-active" : ""} onClick={() => setOpsTab("queue")}>Assessment queue</button>
            <button className={opsTab === "plan" ? "ops-tab-active" : ""} onClick={() => setOpsTab("plan")}>Plan and loadout</button>
            <button className={opsTab === "move-day" ? "ops-tab-active" : ""} onClick={() => setOpsTab("move-day")}>Move-day protocol</button>
          </div>
          <div className="ops-grid">
            <aside className="lead-list" aria-label="Demo leads">
              <div className="lead-list-top"><strong>Jobs and requests</strong><span>{leads.length}</span></div>
              {leads.map((lead) => (
                <button key={lead.id} className={lead.id === selected?.id ? "lead-card lead-card-selected" : "lead-card"} onClick={() => setSelectedLeadId(lead.id)}>
                  <div><span>{lead.id}</span><strong>{lead.customerName}</strong></div>
                  <p>{lead.gallons} gal · {lead.waterType}</p>
                  <div><span className={decisionClass(lead.assessment.decision)}>{decisionLabels[lead.assessment.decision]}</span><small>{lead.stage}</small></div>
                </button>
              ))}
            </aside>
            {selected ? (
              <OpsDetail lead={selected} tab={opsTab} updateLead={updateLead} />
            ) : (
              <div className="empty-state"><h2>No demo records</h2><p>Reset the demo or create an assessment to populate this workspace.</p></div>
            )}
          </div>
        </section>
      )}

      <footer>
        <span>TankHaul Pro · product demonstration</span>
        <span>Ruleset demo-v1 · no production bookings or assurances</span>
      </footer>
    </main>
  );
}

function ContactStep({ form, update }: { form: MoveInput; update: <K extends keyof MoveInput>(key: K, value: MoveInput[K]) => void }) {
  return <>
    <p className="eyebrow">Contact and timing</p><h2>Who should an operator follow up with?</h2>
    <p className="panel-lede">A production version would send this to an approved dispatcher. In this demo, it stays on this device.</p>
    <div className="field-grid two-columns">
      <Field label="Full name"><input value={form.customerName} onChange={(event) => update("customerName", event.target.value)} placeholder="Jordan Kim" autoComplete="name" /></Field>
      <Field label="Preferred contact"><select value={form.preferredContact} onChange={(event) => update("preferredContact", event.target.value as MoveInput["preferredContact"])}><option value="email">Email</option><option value="phone">Phone</option></select></Field>
      <Field label="Email address"><input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
      <Field label="Phone number"><input type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="(310) 555-0123" autoComplete="tel" /></Field>
      <Field label="Preferred move date"><input inputMode="numeric" value={form.moveDate} onChange={(event) => update("moveDate", event.target.value)} placeholder="YYYY-MM-DD" /></Field>
    </div>
    <label className="checkbox-row"><input type="checkbox" checked={form.smsConsent} onChange={(event) => update("smsConsent", event.target.checked)} /><span><strong>Optional SMS consent</strong><small>In a real service, this must be unselected by default and recorded with the lead.</small></span></label>
  </>;
}

function AquariumStep({ form, update, photoNames, setPhotoNames }: { form: MoveInput; update: <K extends keyof MoveInput>(key: K, value: MoveInput[K]) => void; photoNames: string[]; setPhotoNames: (names: string[]) => void }) {
  return <>
    <p className="eyebrow">Aquarium system</p><h2>What is moving with the tank?</h2>
    <div className="field-grid two-columns">
      <Field label="Approximate gallons"><input type="number" min="1" max="600" value={form.gallons} onChange={(event) => update("gallons", Number(event.target.value) || 0)} /></Field>
      <Field label="Water type"><select value={form.waterType} onChange={(event) => update("waterType", event.target.value as MoveInput["waterType"])}><option value="freshwater">Freshwater</option><option value="saltwater">Saltwater</option><option value="reef">Reef system</option></select></Field>
      <Field label="Visible condition"><select value={form.condition} onChange={(event) => update("condition", event.target.value as MoveInput["condition"])}><option value="sound">No visible issue reported</option><option value="unknown">Not sure</option><option value="damaged">Leak, crack, seam, or stand concern</option></select></Field>
      <Field label="System type"><select value={String(form.builtIn)} onChange={(event) => update("builtIn", event.target.value === "true")}><option value="false">Freestanding tank and stand</option><option value="true">Built-in or custom cabinetry</option></select></Field>
    </div>
    <div className="toggle-grid">
      <label className="toggle-option"><input type="checkbox" checked={form.hasLivestock} onChange={(event) => update("hasLivestock", event.target.checked)} /><span><strong>Livestock is present</strong><small>Triggers a continuity plan even for freshwater systems.</small></span></label>
      <label className="photo-option"><strong>Optional route or condition photos</strong><input type="file" accept="image/*" multiple onChange={(event) => setPhotoNames(Array.from(event.target.files ?? []).map((file) => file.name))} /><small>{photoNames.length ? `${photoNames.length} filename${photoNames.length > 1 ? "s" : ""} noted in the demo record` : "Files are not uploaded or retained in this demo."}</small></label>
    </div>
    <Field label="Anything else an operator should know?"><textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} rows={4} placeholder="Stand details, known equipment, door widths, destination timing…" /></Field>
  </>;
}

function AccessStep({ form, update }: { form: MoveInput; update: <K extends keyof MoveInput>(key: K, value: MoveInput[K]) => void }) {
  return <>
    <p className="eyebrow">Access and destination</p><h2>Can the team safely reach both locations?</h2>
    <div className="field-grid two-columns">
      <Field label="Origin ZIP"><input inputMode="numeric" value={form.serviceZip} onChange={(event) => update("serviceZip", event.target.value)} placeholder="90036" /></Field>
      <Field label="Destination ZIP"><input inputMode="numeric" value={form.destinationZip} onChange={(event) => update("destinationZip", event.target.value)} placeholder="90401" /></Field>
      <Field label="Flights of stairs at origin"><select value={form.originStairs} onChange={(event) => update("originStairs", Number(event.target.value))}><option value={0}>None</option><option value={1}>One</option><option value={2}>Two</option><option value={3}>Three or more</option></select></Field>
      <Field label="Flights of stairs at destination"><select value={form.destinationStairs} onChange={(event) => update("destinationStairs", Number(event.target.value))}><option value={0}>None</option><option value={1}>One</option><option value={2}>Two</option><option value={3}>Three or more</option></select></Field>
      <Field label="Elevator or freight access"><select value={form.elevator} onChange={(event) => update("elevator", event.target.value as MoveInput["elevator"])}><option value="no">Not needed</option><option value="yes">Confirmed</option><option value="unknown">Not confirmed</option></select></Field>
    </div>
    <label className="destination-check"><input type="checkbox" checked={form.destinationReady} onChange={(event) => update("destinationReady", event.target.checked)} /><span><strong>Destination is ready to receive the system</strong><small>Water, power, stand/floor support, and access are verified. Leave unchecked if any are uncertain.</small></span></label>
    <div className="callout callout-soft"><strong>Los Angeles pilot coverage</strong><p>ZIP prefixes 900–905 and 910–911 are modeled as in-area. Anything else receives a human route review, not a rejection or booking promise.</p></div>
  </>;
}

function ReviewStep({ assessment, form }: { assessment: Assessment; form: MoveInput }) {
  return <>
    <p className="eyebrow">Review your request</p><h2>Here is the deterministic preliminary result.</h2>
    <div className="assessment-summary">
      <span className={decisionClass(assessment.decision)}>{decisionLabels[assessment.decision]}</span>
      <p>{decisionMessage(assessment.decision)}</p>
      <dl><div><dt>System</dt><dd>{form.gallons} gal {form.waterType}</dd></div><div><dt>Route</dt><dd>{form.serviceZip} → {form.destinationZip}</dd></div><div><dt>Ruleset</dt><dd>{assessment.rulesVersion}</dd></div></dl>
    </div>
    {assessment.estimate ? <EstimateCard assessment={assessment} /> : <ReasonList assessment={assessment} />}
    <div className="callout"><strong>What happens next?</strong><p>Saving this puts a fictional record in the local operations queue. It does not send personal data, reserve capacity, or create a customer account.</p></div>
  </>;
}

function ResultView({ lead, onOps, onRestart }: { lead: DemoLead; onOps: () => void; onRestart: () => void }) {
  const { assessment } = lead;
  return <section className="result-shell"><div className="result-card">
    <p className="eyebrow">Assessment saved to this browser</p><span className={decisionClass(assessment.decision)}>{decisionLabels[assessment.decision]}</span>
    <h1>{assessment.decision === "BOOKABLE" ? "A clear planning range is available." : assessment.decision === "TECH_REVIEW_REQUIRED" ? "This one needs specialist attention." : "Pause here and resolve the condition concern."}</h1>
    <p className="result-lede">{decisionMessage(assessment.decision)}</p>
    {assessment.estimate ? <EstimateCard assessment={assessment} /> : <ReasonList assessment={assessment} />}
    <div className="result-actions"><button className="button button-primary" onClick={onOps}>Open in operations demo →</button><button className="button button-ghost" onClick={onRestart}>Try another scenario</button></div>
    <p className="legal-copy">This demonstration is not a quote, booking, transport agreement, assurance program, or insurance policy.</p>
  </div></section>;
}

function OpsDetail({ lead, tab, updateLead }: { lead: DemoLead; tab: OpsTab; updateLead: (id: string, patch: Partial<DemoLead>) => void }) {
  const { assessment } = lead;
  return <article className="detail-panel">
    <div className="detail-top"><div><p className="eyebrow">{lead.id} · {lead.moveDate || "Date TBD"}</p><h2>{lead.customerName}</h2><p>{lead.gallons} gal {lead.waterType} · {lead.serviceZip} → {lead.destinationZip}</p></div><div className="stage-control"><label htmlFor="stage">Lifecycle state</label><select id="stage" value={lead.stage} onChange={(event) => updateLead(lead.id, { stage: event.target.value as LeadStage })}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></div></div>
    <div className="detail-status"><span className={decisionClass(assessment.decision)}>{decisionLabels[assessment.decision]}</span><p>{decisionMessage(assessment.decision)}</p></div>
    {tab === "queue" && <>
      <section className="detail-section"><h3>Why this result</h3>{assessment.reasons.length ? <ReasonList assessment={assessment} /> : <div className="positive-note">✓ No specialist-review reasons were triggered by the submitted demo inputs.</div>}</section>
      <section className="detail-section detail-two-columns"><div><h3>Customer details</h3><dl className="detail-list"><div><dt>Preferred contact</dt><dd>{lead.preferredContact}</dd></div><div><dt>Email</dt><dd>{lead.email}</dd></div><div><dt>Phone</dt><dd>{lead.phone}</dd></div><div><dt>SMS consent</dt><dd>{lead.smsConsent ? "Recorded in demo" : "Not provided"}</dd></div></dl></div><div><h3>Dispatcher note</h3><textarea value={lead.internalNote} rows={6} onChange={(event) => updateLead(lead.id, { internalNote: event.target.value })} /><small>Updates remain local to this browser.</small></div></section>
    </>}
    {tab === "plan" && <>
      {assessment.estimate ? <EstimateCard assessment={assessment} /> : <div className="callout"><strong>No automatic price shown</strong><p>This disposition requires a specialist review. The plan is provisional until a person confirms the conditions.</p></div>}
      <section className="plan-grid"><PlanColumn title="Crew" items={assessment.crew} /><PlanColumn title="Containers and loadout" items={assessment.loadout} /><PlanColumn title="Water and livestock continuity" items={assessment.waterPlan} /><PlanColumn title="Timeline" items={assessment.timeline} /></section>
    </>}
    {tab === "move-day" && <>
      <section className="move-day-intro"><div><p className="eyebrow">Phone-first protocol</p><h3>Complete in order. Exceptions stay visible.</h3><p>Controls are a fictional demonstration. In a production workflow, each event would have a person, time, evidence, and sync state.</p></div><span className={lead.stage === "Completed" ? "status status-review" : "status status-bookable"}>{lead.stage === "Completed" ? "Dispatch review pending" : "Protocol draft"}</span></section>
      <div className="protocol-list">{protocolSteps.map(([key, label], index) => { const complete = Boolean(lead.protocol[key]); return <button key={key} className={complete ? "protocol-step protocol-complete" : "protocol-step"} onClick={() => updateLead(lead.id, { protocol: { ...lead.protocol, [key]: !complete } })}><span>{complete ? "✓" : index + 1}</span><div><strong>{label}</strong><small>{complete ? "Marked complete in this browser" : index === 3 ? "Required control—record any exception for dispatch review" : "Not yet recorded"}</small></div><b>{complete ? "Recorded" : "Record"}</b></button>; })}</div>
      <div className="callout"><strong>Move Assurance language is intentionally absent.</strong><p>A completed checklist documents protocol events. It is not insurance, a survival guarantee, or an automatic service-credit decision.</p></div>
    </>}
  </article>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="field"><span>{label}</span>{children}</label>; }
function Metric({ label, value, tone }: { label: string; value: string; tone?: "amber" }) { return <div className={tone ? "metric metric-amber" : "metric"}><strong>{value}</strong><span>{label}</span></div>; }
function PlanColumn({ title, items }: { title: string; items: string[] }) { return <div className="plan-column"><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></div>; }
function EstimateCard({ assessment }: { assessment: Assessment }) { if (!assessment.estimate) return null; return <section className="estimate-card"><div><p className="eyebrow">Preliminary planning range</p><h3>{money(assessment.estimate.lowCents)}–{money(assessment.estimate.highCents)}</h3><p>Not a binding quote. A human review is required before any confirmation.</p></div><ul>{assessment.estimate.lineItems.map((line) => <li key={line.label}><span>{line.label}</span><strong>{money(line.cents)}</strong></li>)}</ul></section>; }
function ReasonList({ assessment }: { assessment: Assessment }) { return <div className="reason-list">{assessment.reasons.map((item) => <article key={item.code} className={item.severity === "stop" ? "reason reason-stop" : "reason"}><span>{item.severity === "stop" ? "!" : "i"}</span><div><h3>{item.title}</h3><p>{item.detail}</p><small><strong>Next step:</strong> {item.remedy}</small></div></article>)}</div>; }
