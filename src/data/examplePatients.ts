import type { PatientFeatures } from "@/lib/model";

export type SamplePatient = PatientFeatures & {
  id: string;
  label: string;
  presentation: string;
};

export const SAMPLE_PATIENTS: SamplePatient[] = [
  {
    id: "stemi-acute",
    label: "Classic STEMI presentation",
    presentation:
      "62 y/o male with crushing chest pain, diaphoresis, anterior leads ST elevation.",
    age: 62,
    sex: "male",
    systolicBp: 150,
    heartRate: 105,
    totalCholesterol: 245,
    stElevation: 4.2,
    troponin: 180,
    diabetes: true,
    smoker: true,
    familyHistory: true,
  },
  {
    id: "nstemi-risk",
    label: "NSTEMI risk factors",
    presentation:
      "55 y/o female with exertional chest pressure, troponin trend rising, borderline ST changes.",
    age: 55,
    sex: "female",
    systolicBp: 142,
    heartRate: 88,
    totalCholesterol: 230,
    stElevation: 0.6,
    troponin: 55,
    diabetes: true,
    smoker: false,
    familyHistory: false,
  },
  {
    id: "noncardiac",
    label: "Low probability chest pain",
    presentation:
      "40 y/o female with sharp pleuritic chest pain, normal vitals, clean ECG, non-smoker.",
    age: 40,
    sex: "female",
    systolicBp: 118,
    heartRate: 72,
    totalCholesterol: 180,
    stElevation: 0,
    troponin: 8,
    diabetes: false,
    smoker: false,
    familyHistory: false,
  },
];
