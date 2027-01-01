"use client";
import {
  useRef,
  useState,
  useEffect,
  useImperativeHandle,
  type Ref,
  type FormEvent,
} from "react";
import { ArrowRight, ArrowLeft, Check, Plus } from "lucide-react";
import {
  budgets,
  contactDetails,
  methods,
  formats,
  goals,
  locationSchema,
  timingSchema,
  projectRows,
  type EnquiryData,
} from "@/lib/enquiry";
import { services, SERVICE_SLUGS, type ServiceSlug } from "@/lib/site-services";

const prompts = [
  "What would you like to achieve?",
  "Where is the shoot?",
  "What would you like to receive?",
  "When do you need it?",
  "What’s your estimated budget?",
  "Tell me about your project",
  "How can I reach you?",
  "Review your enquiry",
  "Thanks for getting in touch.",
];
const contactStep = 6;
const reviewStep = contactStep + 1;
const successStep = reviewStep + 1;

type Draft = Omit<EnquiryData, "goal" | "format"> &
  Partial<Pick<EnquiryData, "goal" | "format">>;
const initial: Draft = {
  type: "quote",
  location: "",
  timing: "",
  message: "",
  name: "",
  email: "",
  method: "Email",
  phone: "",
  website: "",
};

function Choices<T extends string>({
  items,
  value,
  onChoose,
  label,
}: {
  items: readonly T[];
  value?: T;
  onChoose: (item: T) => void;
  label: string;
}) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          type="button"
          key={item}
          className="choice"
          aria-pressed={value === item}
          onClick={() => onChoose(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
export default function Enquiry({
  ref,
}: {
  ref: Ref<{ choose: (service: ServiceSlug) => void }>;
}) {
  const [draft, set] = useState(initial);
  const [step, go] = useState(0);
  const [error, warn] = useState("");
  const [sending, busy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [navigation, setNavigation] = useState(0);
  function change(values: Partial<Draft>) {
    set((prev) => ({ ...prev, ...values }));
    warn("");
  }
  function navigate(next: number) {
    warn("");
    setNavigation((count) => count + 1);
    go(next);
  }
  useImperativeHandle(ref, () => ({
    choose(service) {
      if (sending) return;
      change({ service });
      navigate(0);
    },
  }));
  useEffect(() => {
    if (navigation) {
      heading.current?.focus({ preventScroll: true });
      document.getElementById("quote")?.scrollIntoView();
    }
  }, [navigation]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    if (step === 0 && !draft.goal)
      return warn("Choose a goal or select “I’m not sure yet”.");
    if (step === 2 && !draft.format) return warn("Choose an option.");
    if (step === 4 && !draft.budget)
      return warn("Choose a budget or select “I’m not sure yet”.");
    const result =
      step === 1
        ? locationSchema.safeParse(draft.location)
        : step === 3
          ? timingSchema.safeParse(draft.timing)
          : step === contactStep
            ? contactDetails.safeParse(draft)
            : null;
    if (result && !result.success) return warn(result.error.issues[0].message);
    if (step < reviewStep) return navigate(step + 1);
    busy(true);
    warn("");
    try {
      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!response.ok || !(await response.json()).success) throw new Error();
      set(initial);
      navigate(successStep);
    } catch {
      warn(
        "Your enquiry couldn’t be sent. Your answers are still here. Please try again or contact me directly below.",
      );
    } finally {
      busy(false);
    }
  }
  const rows = projectRows(draft);
  function summary() {
    return (
      <div className="summary">
        <h4>Your shoot</h4>
        {rows.map(({ label, value, step: target }) =>
          value ? (
            <button
              type="button"
              key={label}
              disabled={sending}
              onClick={() => navigate(target)}
            >
              <small>{label}</small>
              {value}
              <span>Edit</span>
            </button>
          ) : null,
        )}
        {!rows.length && <p>Your choices will appear here.</p>}
        {step === reviewStep && (
          <button type="button" disabled={sending} onClick={() => navigate(contactStep)}>
            <small>Contact · {draft.method}</small>
            {draft.name}
            <br />
            {draft.email}
            <br />
            {draft.phone}
            <span>Edit</span>
          </button>
        )}
      </div>
    );
  }
  return (
    <section className="section" id="quote">
      <div className="section-head">
        <h2>Build your shoot</h2>
      </div>
      <form
        noValidate
        onSubmit={submit}
        className={step === reviewStep ? "builder review" : "builder"}
      >
        <div className="question">
          {step < contactStep && (
            <div className="progress">
              0{step + 1} / 0{contactStep}{" "}
              <progress
                aria-label="Question progress"
                max={contactStep}
                value={step + 1}
              />
            </div>
          )}
          <h3 tabIndex={-1} ref={heading}>
            {prompts[step]}
          </h3>
          {step === 0 && (
            <>
              {draft.service && (
                <label>
                  Service of interest
                  <select
                    value={draft.service}
                    onChange={(e) =>
                      change({
                        service: (e.target.value || undefined) as
                          ServiceSlug | undefined,
                      })
                    }
                  >
                    <option value="">No preference</option>
                    {SERVICE_SLUGS.map((id) => (
                      <option value={id} key={id}>
                        {services[id].name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <Choices
                label={prompts[0]}
                items={goals}
                value={draft.goal}
                onChoose={(goal) => change({ goal })}
              />
            </>
          )}
          {step === 1 && (
            <label>
              Town, postcode or venue
              <input
                autoComplete="off"
                value={draft.location}
                maxLength={160}
                placeholder="e.g. Norwich, Norfolk"
                onChange={(e) => change({ location: e.target.value })}
              />
            </label>
          )}
          {step === 2 && (
            <Choices
              label={prompts[2]}
              items={formats}
              value={draft.format}
              onChoose={(format) => change({ format })}
            />
          )}
          {step === 3 && (
            <>
              <label>
                Preferred shoot date or timeframe
                <input
                  aria-describedby="timing-help"
                  maxLength={120}
                  value={draft.timing}
                  placeholder="e.g. Early September"
                  onChange={(e) => change({ timing: e.target.value })}
                />
              </label>
              <p id="timing-help">
                Sending an enquiry doesn’t reserve a date. I’ll check my diary
                and let you know if I’m available or suggest another time.
              </p>
              <button
                type="button"
                className="link"
                onClick={() => change({ timing: "Flexible" })}
              >
                My dates are flexible
              </button>
            </>
          )}
          {step === 4 && (
            <Choices
              label={prompts[4]}
              items={budgets}
              value={draft.budget}
              onChoose={(budget) => change({ budget })}
            />
          )}
          {step === 5 && (
            <label>
              Project notes (optional)
              <textarea
                maxLength={3000}
                rows={5}
                placeholder="What would make this shoot a success for you?"
                value={draft.message}
                onChange={(e) => change({ message: e.target.value })}
              />
            </label>
          )}
          {step === contactStep && (
            <>
              <label>
                Name
                <input
                  autoComplete="name"
                  maxLength={100}
                  value={draft.name}
                  onChange={(e) => change({ name: e.target.value })}
                />
              </label>
              <label>
                Email address
                <input
                  autoComplete="email"
                  type="email"
                  maxLength={254}
                  value={draft.email}
                  onChange={(e) => change({ email: e.target.value })}
                />
              </label>
              <fieldset>
                <legend>How would you prefer to hear from me?</legend>
                <Choices
                  label="Preferred reply"
                  items={methods}
                  value={draft.method}
                  onChoose={(method) => change({ method })}
                />
              </fieldset>
              <label>
                Phone number{" "}
                {draft.method === "Email" ? "(optional)" : "(required)"}
                <input
                  type="tel"
                  autoComplete="tel"
                  maxLength={32}
                  value={draft.phone}
                  onChange={(e) => change({ phone: e.target.value })}
                />
              </label>
            </>
          )}
          <input
            hidden
            tabIndex={-1}
            autoComplete="off"
            name="website"
            value={draft.website}
            onChange={(e) => change({ website: e.target.value })}
          />
          {step === reviewStep && (
            <p>
              I’ll review your plans and get back to you by{" "}
              {draft.method.toLowerCase()} with a quote or to arrange a chat.
            </p>
          )}
          {step === successStep && (
            <>
              <p>
                Your enquiry has been sent. I’ll be in touch personally to
                discuss your shoot.
              </p>
              <button
                className="link"
                type="button"
                onClick={() => navigate(0)}
              >
                Start another enquiry
              </button>
            </>
          )}
        </div>
        {step < successStep && (
          <>
            <div className="actions">
              {error && <p role="alert">{error}</p>}
              {step > 0 && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => navigate(step - 1)}
                >
                  <ArrowLeft size={18} /> Back
                </button>
              )}
              <button className="cta" disabled={sending} type="submit">
                {sending
                  ? "Sending…"
                  : step === reviewStep
                    ? "Send enquiry"
                    : step === contactStep
                      ? "Review enquiry"
                      : "Continue"}
                {step === reviewStep ? <Check /> : <ArrowRight />}
              </button>
            </div>
            <aside>{summary()}</aside>
            {step < reviewStep && (
              <details key={step} className="mobile-summary">
                <summary>
                  Your shoot <Plus />
                </summary>
                {summary()}
              </details>
            )}
          </>
        )}
      </form>
    </section>
  );
}
