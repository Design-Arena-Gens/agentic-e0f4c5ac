import { PredictionForm } from "@/components/PredictionForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100">
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_#1e293b_0%,_transparent_55%)] opacity-60" />
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-slate-50 via-white to-slate-200" />
        <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-16 px-6 pb-24 pt-20 lg:px-10">
          <header className="space-y-8 text-slate-100">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1 text-sm font-medium tracking-wide text-white/90 backdrop-blur">
              AI-powered triage assistant
            </div>
            <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
              <div className="space-y-6">
                <h1 className="text-4xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
                  Rapid STEMI detection from bedside biomarkers and ECG markers.
                </h1>
                <p className="max-w-2xl text-lg text-slate-200/90 lg:text-xl">
                  Combine hemodynamics, lab markers, and electrocardiographic
                  features to produce an interpretable probability estimate
                  aligned with current ACC/AHA chest pain pathways.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/10 p-6 text-sm leading-relaxed text-white/80 shadow-lg backdrop-blur-xl">
                <p>
                  Enter real-time triage data to prioritise catheterisation lab
                  activation and acute coronary syndrome management. The model
                  surfaces the top contributing drivers so cardiology teams can
                  quickly cross-check against ECG and troponin trends.
                </p>
                <p className="mt-4 font-semibold text-white">
                  ⚠️ Clinical decision support only.
                </p>
                <p className="text-xs text-white/70">
                  Never replace guideline-directed medical therapy or clinician
                  judgment. Always validate with ECG interpretation and serial
                  biomarkers.
                </p>
              </div>
            </div>
          </header>

          <PredictionForm />

          <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white/80 p-10 shadow-sm backdrop-blur">
            <h2 className="text-2xl font-semibold text-slate-900">
              Implementation Notes
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Model design
                </h3>
                <p className="text-sm text-slate-600">
                  Logistic regression calibrated against synthetic cohort data
                  approximating STEMI prevalence. Coefficients weight ECG
                  findings (ST elevation) and myocardial injury markers
                  (troponin) most heavily.
                </p>
              </article>
              <article className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Feature hygiene
                </h3>
                <p className="text-sm text-slate-600">
                  Inputs are range-clamped to physiologic boundaries to guard
                  against erroneous device telemetry. Boolean risk factors treat
                  positive findings as additive log-odds adjustments.
                </p>
              </article>
              <article className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Explainability
                </h3>
                <p className="text-sm text-slate-600">
                  Contribution summary exposes each feature&apos;s log-odds
                  impact, allowing clinicians to cross-reference with observed
                  symptoms, ECG strips, and lab values.
                </p>
              </article>
              <article className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Operational readiness
                </h3>
                <p className="text-sm text-slate-600">
                  Designed for Vercel deployment with responsive layout for
                  tablets and desk dashboards in ED triage bays.
                </p>
              </article>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
