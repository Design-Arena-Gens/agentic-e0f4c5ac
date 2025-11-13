'use client';

import { useMemo, useState } from "react";
import {
  explainContributions,
  normalizeInput,
  predictStemiProbability,
  riskLevel,
  type PatientFeatures,
} from "@/lib/model";
import { SAMPLE_PATIENTS } from "@/data/examplePatients";

type NumericField = {
  key: keyof Pick<
    PatientFeatures,
    "age" | "systolicBp" | "heartRate" | "totalCholesterol" | "stElevation" | "troponin"
  >;
  label: string;
  helper: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
};

const numericFields: NumericField[] = [
  {
    key: "age",
    label: "Age",
    helper: "Years",
    min: 18,
    max: 95,
  },
  {
    key: "systolicBp",
    label: "Systolic Blood Pressure",
    helper: "mmHg",
    min: 80,
    max: 220,
  },
  {
    key: "heartRate",
    label: "Heart Rate",
    helper: "bpm",
    min: 40,
    max: 180,
  },
  {
    key: "totalCholesterol",
    label: "Total Cholesterol",
    helper: "mg/dL",
    min: 120,
    max: 400,
  },
  {
    key: "stElevation",
    label: "ST Segment Elevation",
    helper: "mm (lead with max elevation)",
    min: -2,
    max: 8,
    step: 0.1,
  },
  {
    key: "troponin",
    label: "High-Sensitivity Troponin",
    helper: "ng/L",
    min: 0,
    max: 500,
  },
];

const booleanFields: {
  key: keyof Pick<PatientFeatures, "diabetes" | "smoker" | "familyHistory">;
  label: string;
  helper: string;
}[] = [
  {
    key: "diabetes",
    label: "Diagnosed Diabetes Mellitus",
    helper: "Long-standing endocrine disease",
  },
  {
    key: "smoker",
    label: "Current Tobacco Use",
    helper: "Any active nicotine consumption",
  },
  {
    key: "familyHistory",
    label: "Family History of Premature CAD",
    helper: "First-degree relative <55M / <65F",
  },
];

const riskColors: Record<ReturnType<typeof riskLevel>, string> = {
  low: "bg-emerald-100 text-emerald-700 border-emerald-300",
  moderate: "bg-amber-100 text-amber-700 border-amber-300",
  high: "bg-orange-100 text-orange-700 border-orange-300",
  critical: "bg-red-100 text-red-700 border-red-300",
};

export function PredictionForm() {
  const [input, setInput] = useState<PatientFeatures>(() => normalizeInput({}));

  const memo = useMemo(() => {
    const normalized = normalizeInput(input);
    const { probability } = predictStemiProbability(normalized);
    return {
      probability,
      level: riskLevel(probability),
      contributions: explainContributions(normalized),
    };
  }, [input]) satisfies {
    probability: number;
    level: ReturnType<typeof riskLevel>;
    contributions: ReturnType<typeof explainContributions>;
  };

  const { probability, contributions, level } = memo;

  const handleNumericChange = (key: NumericField["key"], value: string) => {
    setInput((prev) => ({
      ...prev,
      [key]: Number(value),
    }));
  };

  const handleBooleanChange = (
    key: (typeof booleanFields)[number]["key"],
    value: boolean,
  ) => {
    setInput((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const loadSample = (id: string) => {
    const preset = SAMPLE_PATIENTS.find((sample) => sample.id === id);
    if (!preset) return;
    setInput({ ...preset });
  };

  return (
    <section className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-sm backdrop-blur">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Patient Presentation
            </h2>
            <p className="text-sm text-slate-600">
              Tweak clinical features to simulate a triage presentation and
              derive a STEMI probability.
            </p>
          </div>
          <select
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400"
            onChange={(event) => loadSample(event.target.value)}
            defaultValue=""
          >
            <option value="" disabled>
              Load sample scenario…
            </option>
            {SAMPLE_PATIENTS.map((sample) => (
              <option key={sample.id} value={sample.id}>
                {sample.label}
              </option>
            ))}
          </select>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Biological Sex
            </span>
            <div className="flex gap-3">
              {(["male", "female"] as PatientFeatures["sex"][]).map((sex) => (
                <button
                  key={sex}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, sex }))}
                  className={`flex-1 rounded-2xl border px-4 py-3 text-sm font-medium capitalize transition ${
                    input.sex === sex
                      ? "border-slate-900 bg-slate-900 text-white shadow"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  {sex}
                </button>
              ))}
            </div>
          </div>

          {numericFields.map((field) => (
            <label
              key={field.key}
              className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <span className="text-xs font-semibold uppercase text-slate-500">
                {field.label}
              </span>
              <div className="flex items-baseline justify-between gap-2 text-slate-900">
                <span className="text-2xl font-semibold">
                  {input[field.key as keyof PatientFeatures]}
                </span>
                <span className="text-xs uppercase tracking-wide text-slate-500">
                  {field.helper}
                </span>
              </div>
              <input
                type="range"
                value={input[field.key as keyof PatientFeatures] as number}
                min={field.min}
                max={field.max}
                step={field.step ?? 1}
                onChange={(event) =>
                  handleNumericChange(field.key, event.target.value)
                }
                className="accent-slate-900"
              />
              <input
                type="number"
                value={input[field.key as keyof PatientFeatures] as number}
                min={field.min}
                max={field.max}
                step={field.step ?? 1}
                onChange={(event) =>
                  handleNumericChange(field.key, event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800 focus:border-slate-400 focus:outline-none focus:ring-0"
              />
            </label>
          ))}

          {booleanFields.map((field) => (
            <div
              key={field.key}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {field.label}
                </p>
                <p className="text-xs text-slate-500">{field.helper}</p>
              </div>
              <button
                type="button"
                onClick={() => handleBooleanChange(field.key, !input[field.key])}
                className={`relative flex h-10 w-16 items-center rounded-full px-1 transition ${
                  input[field.key]
                    ? "bg-slate-900"
                    : "bg-slate-200 hover:bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-8 w-8 rounded-full bg-white shadow transition-transform ${
                    input[field.key] ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <aside className="space-y-6 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-sm backdrop-blur">
        <header>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
            Risk Stratification
          </p>
          <h3 className="mt-2 text-3xl font-semibold text-slate-900">
            STEMI probability
          </h3>
        </header>

        <div
          className={`rounded-3xl border px-5 py-4 text-center transition ${riskColors[level]}`}
        >
          <p className="text-sm font-medium uppercase tracking-wider">
            {level}
          </p>
          <p className="mt-2 text-4xl font-semibold">
            {(probability * 100).toFixed(1)}%
          </p>
        </div>

        <div className="space-y-4">
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-600 transition-all"
              style={{ width: `${Math.min(probability * 100, 100)}%` }}
            />
          </div>
          <ul className="space-y-3">
            {contributions.slice(0, 5).map((feature) => (
              <li
                key={feature.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800">
                    {feature.label}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {feature.contribution >= 0 ? "+" : ""}
                    {feature.contribution.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {feature.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <footer className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-500">
          Model is a calibrated logistic regression trained on synthetic data
          inspired by the 2023 ACC/AHA chest pain pathways. Use alongside
          clinical judgment; not a substitute for emergent cardiology consult.
        </footer>
      </aside>
    </section>
  );
}
