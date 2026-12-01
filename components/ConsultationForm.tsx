"use client";

import { useState, useRef, useEffect } from "react";
import { submitForm } from "@/lib/form-handler";
import { analytics } from "@/lib/analytics";
import Honeypot from "@/components/ui/Honeypot";

const inputBase =
  "w-full border-0 border-b bg-transparent px-0 py-3.5 text-[15px] text-bark placeholder:text-clay outline-none transition-colors focus:border-moss";
const inputNormal = `${inputBase} border-clay/30`;
const inputError = `${inputBase} border-terracotta focus:border-terracotta`;
const labelCls = "block text-[11px]   font-medium text-clay mb-2";

const SERVICES = [
  "Landscape",
  "Hardscape & Pavers",
  "Outdoor Structure",
  "Fencing",
  "Pool & Pool Surround",
  "Other",
] as const;

const BUDGETS = [
  "$0–$5,000",
  "$5,000–$10,000",
  "$10,000–$15,000",
  "$15,000–$20,000",
  "$20,000–$25,000",
  "$25,000–$30,000",
  "$30,000–$50,000",
  "$50,000–$75,000",
  "$75,000–$100,000",
  "$100,000–$150,000",
  "$150,000+",
] as const;

const TIMEFRAMES = ["This season", "Within 6 months", "Within a year", "Exploratory"];

// Single-word labels stay on one line at every breakpoint — the
// section headings inside each step still spell out the full context
// ("Tell us about you.", "Timeline & budget.", etc.).
const STEPS = [
  { id: 1, label: "About" },
  { id: 2, label: "Project" },
  { id: 3, label: "Timeline" },
  { id: 4, label: "Vision" },
];

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  services: string[];
  otherService: string;
  city: string;
  state: string;
  squareFootage: string;
  budget: string;
  startTimeframe: string;
  endTimeframe: string;
  vision: string;
};

const INITIAL: FormState = {
  firstName: "", lastName: "", email: "", phone: "",
  services: [], otherService: "", city: "", state: "NC", squareFootage: "",
  budget: "", startTimeframe: "", endTimeframe: "",
  vision: "",
};

export default function ConsultationForm() {
  const cardTopRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hasNavigatedRef = useRef(false);
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const startedRef = useRef(false);

  // Only scroll after the visitor navigates between steps, and only when the
  // top of the form card is tucked behind the sticky header or off-screen.
  useEffect(() => {
    if (!hasNavigatedRef.current || !cardTopRef.current) return;
    const offset = window.innerWidth >= 1024 ? 140 : 104;
    const rect = cardTopRef.current.getBoundingClientRect();
    if (rect.top < offset - 8 || rect.top > window.innerHeight * 0.55) {
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - offset),
        behavior: "smooth",
      });
    }
  }, [step]);

  function markStarted() {
    // §15: record that the visitor engaged the form, once, with no field data.
    if (!startedRef.current) {
      startedRef.current = true;
      analytics.formStart("consultation");
    }
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    markStarted();
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: false }));
  }

  function toggleService(category: string) {
    markStarted();
    setData((d) => {
      const exists = d.services.includes(category);
      const nextList = exists
        ? d.services.filter((item) => item !== category)
        : SERVICES.filter((item) => item === category || d.services.includes(item));
      return {
        ...d,
        services: nextList,
        otherService: category === "Other" && exists ? "" : d.otherService,
      };
    });
    setErrors((e) => ({ ...e, services: false }));
  }

  function validateStep(s: number): boolean {
    const e: Record<string, boolean> = {};
    if (s === 1) {
      if (!data.firstName.trim()) e.firstName = true;
      if (!data.lastName.trim()) e.lastName = true;
      if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = true;
      if (!data.phone.trim()) e.phone = true;
    } else if (s === 2) {
      if (data.services.length === 0) e.services = true;
      if (!data.city.trim()) e.city = true;
    } else if (s === 3) {
      if (!data.budget) e.budget = true;
      if (!data.startTimeframe) e.startTimeframe = true;
    } else if (s === 4) {
      if (!data.vision.trim()) e.vision = true;
    }
    setErrors(e);
    const invalid = Object.keys(e);
    // §15: field names only — never the values the visitor typed.
    if (invalid.length > 0) analytics.formInvalid("consultation", invalid);
    return invalid.length === 0;
  }

  function next() {
    if (validateStep(step)) {
      analytics.formStep("consultation", step);
      hasNavigatedRef.current = true;
      setStep((s) => Math.min(STEPS.length, s + 1));
    }
  }

  function prev() {
    hasNavigatedRef.current = true;
    setStep((s) => Math.max(1, s - 1));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    if (step < STEPS.length) {
      next();
      return;
    }
    if (!validateStep(4)) return;

    setStatus("submitting");
    setErrorMsg("");

    const hasOther = data.services.includes("Other");
    const payload = {
      name: `${data.firstName} ${data.lastName}`.trim(),
      email: data.email,
      phone: data.phone,
      city: `${data.city}, ${data.state}`,
      service: data.services.join(", "),
      otherService: hasOther ? data.otherService.trim() : "",
      squareFootage: data.squareFootage,
      budget: data.budget,
      startTimeframe: data.startTimeframe,
      endTimeframe: data.endTimeframe,
      vision: data.vision,
      company: new FormData(e.currentTarget).get("company")?.toString() || "",
    };

    try {
      const result = await submitForm("consultation", payload as Record<string, string>);
      if (result.success) {
        analytics.formSuccess("consultation");
        setStatus("success");
        setData(INITIAL);
      } else {
        analytics.formFailed("consultation", "delivery");
        setStatus("error");
        setErrorMsg(result.message);
      }
    } catch {
      analytics.formFailed("consultation", "exception");
      setStatus("error");
      setErrorMsg("Something went wrong. Please try again or call us directly.");
    }
  }

  if (status === "success") {
    return (
      <div className="text-center py-20" role="status" aria-live="polite">
        <div className="h-16 w-16 border border-moss/40 flex items-center justify-center mx-auto mb-7">
          <svg className="h-7 w-7 text-moss" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
        <h2 className="font-display text-4xl sm:text-5xl text-bark mb-4 font-light tracking-tight">
          Thank you.
        </h2>
        <p className="text-[16px] text-clay leading-relaxed max-w-md mx-auto">
          We&rsquo;ve received your project details. A member of the Yardie team will reach out within 24 hours to set up a property visit.
        </p>
      </div>
    );
  }

  return (
    <div ref={cardTopRef} className="bg-cream scroll-mt-24 lg:scroll-mt-28">
      {/* Stepper — circles centered on a single connector line that
          fills with moss as the user advances. Labels sit below each
          circle, single-word so they don't wrap or fight each other. */}
      <div className="relative mb-10 lg:mb-14">
        {/* Background track + filled progress — sit behind the circles
            and span exactly between the first and last circle centers. */}
        <div aria-hidden className="absolute top-4 left-4 right-4 h-px bg-clay/20" />
        <div
          aria-hidden
          className="absolute top-4 left-4 h-px bg-moss transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: `calc(${
              ((Math.min(step, STEPS.length) - 1) / (STEPS.length - 1)) * 100
            }% - ${
              ((Math.min(step, STEPS.length) - 1) / (STEPS.length - 1)) * 32
            }px)`,
          }}
        />

        <ol className="relative flex items-start justify-between">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <li key={s.id} className="flex flex-col items-center text-center">
                <span
                  className={`relative z-10 inline-flex items-center justify-center h-8 w-8 rounded-full border text-[12px] font-medium transition-colors duration-300 ${
 done
 ? "bg-moss border-moss text-cream"
 : active
 ? "bg-cream border-bark text-bark"
 : "bg-cream border-clay/30 text-clay"
 }`}
                >
                  {done ? (
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.25} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  ) : (
                    s.id
                  )}
                </span>
                <span
                  className={`mt-3 text-[10.5px] whitespace-nowrap transition-colors duration-300 ${
 active ? "text-bark font-medium" : done ? "text-clay" : "text-clay"
 }`}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <form ref={formRef} onSubmit={submit} noValidate>
        <Honeypot />

        {status === "error" && (
          <div role="alert" className="mb-6 p-4 bg-terracotta/10 border border-terracotta/40">
            <p className="text-[13px] text-terracotta font-medium">{errorMsg}</p>
          </div>
        )}

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-7">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl text-bark font-light tracking-tight">Tell us about you.</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="firstName" className={labelCls}>First Name <span className="text-terracotta">*</span></label>
                <input id="firstName" type="text" required className={errors.firstName ? inputError : inputNormal}
                  value={data.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Jane" />
              </div>
              <div>
                <label htmlFor="lastName" className={labelCls}>Last Name <span className="text-terracotta">*</span></label>
                <input id="lastName" type="text" required className={errors.lastName ? inputError : inputNormal}
                  value={data.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Doe" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="email" className={labelCls}>Email <span className="text-terracotta">*</span></label>
                <input id="email" type="email" required className={errors.email ? inputError : inputNormal}
                  value={data.email} onChange={(e) => set("email", e.target.value)} placeholder="you@email.com" />
              </div>
              <div>
                <label htmlFor="phone" className={labelCls}>Phone <span className="text-terracotta">*</span></label>
                <input id="phone" type="tel" required className={errors.phone ? inputError : inputNormal}
                  value={data.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(252) 555-0123" />
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-7">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl text-bark font-light tracking-tight">The project.</h2>
            </div>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <label className="block text-[11px] font-medium text-clay">
                  Project categories <span className="text-terracotta">*</span>
                </label>
                <span className="text-[11px] text-clay/80">Select all that apply</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1" role="group" aria-label="Project categories">
                {SERVICES.map((s) => {
                  const selected = data.services.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleService(s)}
                      aria-pressed={selected}
                      className={`flex items-center justify-between gap-3 px-4 py-3 text-left text-[13px] tracking-wide border transition-colors ${
                        selected
                          ? "bg-bark text-cream border-bark"
                          : "bg-cream text-bark border-clay/30 hover:border-bark"
                      }`}
                    >
                      <span>{s}</span>
                      <span
                        aria-hidden
                        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                          selected
                            ? "border-cream/80 bg-cream text-bark"
                            : "border-clay/40 bg-transparent"
                        }`}
                      >
                        {selected && (
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.services && (
                <p className="text-[11px] text-terracotta mt-2">Please select at least one category</p>
              )}

              {data.services.includes("Other") && (
                <div className="mt-5">
                  <label htmlFor="otherService" className={labelCls}>
                    Tell us about &ldquo;Other&rdquo; <span className="text-clay/70 font-normal">(optional)</span>
                  </label>
                  <input
                    id="otherService"
                    type="text"
                    className={inputNormal}
                    value={data.otherService}
                    onChange={(e) => set("otherService", e.target.value)}
                    placeholder="e.g. drainage, outdoor lighting, irrigation, grading..."
                  />
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="sm:col-span-2">
                <label htmlFor="city" className={labelCls}>City <span className="text-terracotta">*</span></label>
                <input id="city" type="text" required className={errors.city ? inputError : inputNormal}
                  value={data.city} onChange={(e) => set("city", e.target.value)} placeholder="Greenville" />
              </div>
              <div>
                <label htmlFor="state" className={labelCls}>State</label>
                <input id="state" type="text" className={inputNormal}
                  value={data.state} onChange={(e) => set("state", e.target.value)} placeholder="NC" />
              </div>
            </div>
            <div>
              <label htmlFor="sqft" className={labelCls}>Approximate property / project size (sq. ft.)</label>
              <input id="sqft" type="text" className={inputNormal}
                value={data.squareFootage} onChange={(e) => set("squareFootage", e.target.value)} placeholder="e.g. 4,500" />
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-7">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl text-bark font-light tracking-tight">Timeline & budget.</h2>
              <p className="mt-3 max-w-xl text-[14.5px] text-clay leading-relaxed">
                Honest ranges help us recommend an honest direction. Numbers won&rsquo;t lock you in — they help us decide whether we&rsquo;re a fit.
              </p>
            </div>
            <div>
              <label className={labelCls}>Construction budget <span className="text-terracotta">*</span></label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1" role="group" aria-label="Construction budget">
                {BUDGETS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => set("budget", b)}
                    aria-pressed={data.budget === b}
                    className={`px-3 py-2.5 text-[12.5px] sm:text-[13px] tabular-nums border text-center transition-colors ${
                      data.budget === b
                        ? "bg-bark text-cream border-bark"
                        : "bg-cream text-bark border-clay/30 hover:border-bark"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              {errors.budget && <p className="text-[11px] text-terracotta mt-2">Please select a budget range</p>}
            </div>
            <div>
              <label className={labelCls}>When would you like to begin? <span className="text-terracotta">*</span></label>
              <div className="flex flex-wrap gap-2 mt-1" role="group" aria-label="Start timeframe">
                {TIMEFRAMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set("startTimeframe", t)}
                    aria-pressed={data.startTimeframe === t}
                    className={`px-4 py-2 text-[13px] border transition-colors ${
                      data.startTimeframe === t
                        ? "bg-bark text-cream border-bark"
                        : "bg-cream text-bark border-clay/30 hover:border-bark"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {errors.startTimeframe && <p className="text-[11px] text-terracotta mt-2">Please choose a starting timeframe</p>}
            </div>
            <div>
              <label htmlFor="endTimeframe" className={labelCls}>Any deadline or completion target?</label>
              <input id="endTimeframe" type="text" className={inputNormal}
                value={data.endTimeframe} onChange={(e) => set("endTimeframe", e.target.value)} placeholder="e.g. before next summer" />
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="space-y-7">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl text-bark font-light tracking-tight">Your vision.</h2>
              <p className="mt-3 max-w-xl text-[14.5px] text-clay leading-relaxed">
                Tell us what you&rsquo;re imagining — even in fragments. Photos and references can come later; the words are what start the design.
              </p>
            </div>
            <div>
              <label htmlFor="vision" className={labelCls}>What are you imagining? <span className="text-terracotta">*</span></label>
              <textarea
                id="vision" rows={6} required className={`${errors.vision ? inputError : inputNormal} resize-y`}
                value={data.vision} onChange={(e) => set("vision", e.target.value)}
                placeholder="A rear terrace for entertaining, a front-yard refresh, a long-term masonry plan..."
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 flex items-center justify-between gap-4 pt-8 border-t border-border">
          <button
            type="button"
            onClick={prev}
            disabled={step === 1}
            className="text-[11px] font-medium text-clay disabled:opacity-30 disabled:cursor-not-allowed hover:text-bark transition-colors"
          >
            ← Back
          </button>

          {step < STEPS.length ? (
            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-2.5 px-9 py-4 bg-bark text-cream text-[12px] font-medium hover:bg-earth transition-colors"
            >
              Continue
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </button>
          ) : (
            <button
              type="submit"
              disabled={status === "submitting"}
              className="group inline-flex items-center justify-center gap-2.5 px-9 py-4 bg-bark text-cream text-[12px] font-medium hover:bg-earth disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {status === "submitting" ? "Submitting..." : "Submit"}
              {status !== "submitting" && (
                <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              )}
            </button>
          )}
        </div>

        <p className="pt-6 text-[10.5px] text-clay leading-relaxed">
          By submitting this form you agree to our{" "}
          <a href="/legal/privacy-policy" className="underline underline-offset-2 hover:text-bark transition-colors">Privacy Policy</a>{" "}
          and{" "}
          <a href="/legal/terms-of-service" className="underline underline-offset-2 hover:text-bark transition-colors">Terms of Service</a>.
          This site is protected by reCAPTCHA and the Google{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-bark transition-colors">Privacy Policy</a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-bark transition-colors">Terms of Service</a>{" "}
          apply.
        </p>
      </form>
    </div>
  );
}
