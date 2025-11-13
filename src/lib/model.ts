export type Sex = "male" | "female";

export type PatientFeatures = {
  age: number;
  sex: Sex;
  systolicBp: number;
  heartRate: number;
  totalCholesterol: number;
  stElevation: number;
  troponin: number;
  diabetes: boolean;
  smoker: boolean;
  familyHistory: boolean;
};

export type FeatureContribution = {
  id: keyof PatientFeatures | "sex";
  label: string;
  value: number;
  contribution: number;
  weight: number;
  description: string;
};

const MODEL_COEFFICIENTS = {
  intercept: -5.25,
  age: 0.032,
  male: 0.48,
  female: 0,
  systolicBp: 0.015,
  heartRate: 0.012,
  totalCholesterol: 0.0015,
  stElevation: 1.85,
  troponin: 1.35,
  diabetes: 0.72,
  smoker: 0.56,
  familyHistory: 0.44,
};

const FEATURE_DESCRIPTORS: Record<string, Omit<FeatureContribution, "value" | "contribution">> =
  {
    age: {
      id: "age",
      label: "Age",
      weight: MODEL_COEFFICIENTS.age,
      description: "Higher age increases susceptibility to ischemic events.",
    },
    sex: {
      id: "sex",
      label: "Biological Sex",
      weight: MODEL_COEFFICIENTS.male,
      description:
        "Males have elevated STEMI risk; model encodes female baseline at 0.",
    },
    systolicBp: {
      id: "systolicBp",
      label: "Systolic BP",
      weight: MODEL_COEFFICIENTS.systolicBp,
      description:
        "Elevated blood pressure correlates with vascular stress and plaque rupture.",
    },
    heartRate: {
      id: "heartRate",
      label: "Heart Rate",
      weight: MODEL_COEFFICIENTS.heartRate,
      description:
        "Tachycardia can reflect myocardial distress and influences demand ischemia.",
    },
    totalCholesterol: {
      id: "totalCholesterol",
      label: "Total Cholesterol",
      weight: MODEL_COEFFICIENTS.totalCholesterol,
      description:
        "Higher lipid burden contributes to atherosclerotic plaque instability.",
    },
    stElevation: {
      id: "stElevation",
      label: "ST Elevation (mm)",
      weight: MODEL_COEFFICIENTS.stElevation,
      description:
        "Pathognomonic indicator; strong driver of STEMI classification in ECGs.",
    },
    troponin: {
      id: "troponin",
      label: "High-Sensitivity Troponin (ng/L)",
      weight: MODEL_COEFFICIENTS.troponin,
      description:
        "Elevated troponins indicate acute myocardial injury and necrosis.",
    },
    diabetes: {
      id: "diabetes",
      label: "Diabetes",
      weight: MODEL_COEFFICIENTS.diabetes,
      description:
        "Diabetes promotes endothelial dysfunction and macrovascular disease.",
    },
    smoker: {
      id: "smoker",
      label: "Current Smoker",
      weight: MODEL_COEFFICIENTS.smoker,
      description:
        "Smoking accelerates thrombus formation and reduces oxygen delivery.",
    },
    familyHistory: {
      id: "familyHistory",
      label: "Family History",
      weight: MODEL_COEFFICIENTS.familyHistory,
      description:
        "First-degree history of premature CAD increases personal risk profile.",
    },
  };

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

export function predictStemiProbability(features: PatientFeatures) {
  const {
    age,
    sex,
    systolicBp,
    heartRate,
    totalCholesterol,
    stElevation,
    troponin,
    diabetes,
    smoker,
    familyHistory,
  } = features;

  const linear =
    MODEL_COEFFICIENTS.intercept +
    MODEL_COEFFICIENTS.age * age +
    MODEL_COEFFICIENTS.systolicBp * systolicBp +
    MODEL_COEFFICIENTS.heartRate * heartRate +
    MODEL_COEFFICIENTS.totalCholesterol * totalCholesterol +
    MODEL_COEFFICIENTS.stElevation * stElevation +
    MODEL_COEFFICIENTS.troponin * troponin +
    MODEL_COEFFICIENTS.diabetes * Number(diabetes) +
    MODEL_COEFFICIENTS.smoker * Number(smoker) +
    MODEL_COEFFICIENTS.familyHistory * Number(familyHistory) +
    (sex === "male" ? MODEL_COEFFICIENTS.male : MODEL_COEFFICIENTS.female);

  const probability = clamp(sigmoid(linear), 0, 1);
  const score = clamp(linear, -6, 6);

  return { probability, score };
}

export function riskLevel(probability: number) {
  if (probability >= 0.75) return "critical";
  if (probability >= 0.5) return "high";
  if (probability >= 0.25) return "moderate";
  return "low";
}

export function explainContributions(
  features: PatientFeatures,
): FeatureContribution[] {
  const contributions: FeatureContribution[] = [];

  Object.entries(FEATURE_DESCRIPTORS).forEach(([key, descriptor]) => {
    const featureKey = key as keyof PatientFeatures;

    if (featureKey === "sex") {
      const value = features.sex === "male" ? 1 : 0;
      contributions.push({
        ...descriptor,
        id: "sex",
        value,
        contribution:
          (features.sex === "male"
            ? MODEL_COEFFICIENTS.male
            : MODEL_COEFFICIENTS.female) * value,
      });
      return;
    }

    const value = features[featureKey];
    const normalizedValue =
      typeof value === "boolean" ? Number(value) : (value as number);
    contributions.push({
      ...descriptor,
      id: featureKey,
      value: typeof value === "boolean" ? Number(value) : (value as number),
      contribution: descriptor.weight * normalizedValue,
    });
  });

  return contributions.sort(
    (a, b) => Math.abs(b.contribution) - Math.abs(a.contribution),
  );
}

export function defaultPatient(): PatientFeatures {
  return {
    age: 58,
    sex: "male",
    systolicBp: 138,
    heartRate: 92,
    totalCholesterol: 225,
    stElevation: 2.8,
    troponin: 85,
    diabetes: true,
    smoker: false,
    familyHistory: true,
  };
}

export function normalizeInput(input: Partial<PatientFeatures>): PatientFeatures {
  return {
    age: clamp(input.age ?? 58, 18, 95),
    sex: input.sex ?? "male",
    systolicBp: clamp(input.systolicBp ?? 120, 80, 220),
    heartRate: clamp(input.heartRate ?? 75, 40, 180),
    totalCholesterol: clamp(input.totalCholesterol ?? 200, 100, 400),
    stElevation: clamp(input.stElevation ?? 0, -2, 8),
    troponin: clamp(input.troponin ?? 12, 0, 500),
    diabetes: input.diabetes ?? false,
    smoker: input.smoker ?? false,
    familyHistory: input.familyHistory ?? false,
  };
}

