# STEMI Detection Assistant

Interactive clinical decision-support dashboard that estimates ST-Elevation Myocardial Infarction (STEMI) probability from bedside vitals, lab markers, and electrocardiographic indicators. The interface surfaces leading contributors so clinicians can audit the model before escalating care.

## Features

- Adjustable sliders and toggles for hemodynamics, troponin, risk factors, and ST elevation.
- Instant probability estimate with risk stratification badges and animated probability gauge.
- Explainability panel ranks feature contributions to the model log-odds.
- Sample scenarios to simulate classic and atypical presentations during triage.

## Local Development

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to interact with the dashboard.

## Production Build

```bash
npm run build
npm start
```

## Tech Stack

- [Next.js 16](https://nextjs.org) with the App Router
- TypeScript and Tailwind CSS
- Custom logistic regression model calibrated to synthetic cohorts inspired by ACC/AHA chest pain pathways

## Deployment

This project is ready for Vercel:

```bash
vercel deploy --prod
```

After deployment, the production app lives at `https://agentic-e0f4c5ac.vercel.app`.

---

⚠️ The model is for research and education only and must not replace clinician judgment.
