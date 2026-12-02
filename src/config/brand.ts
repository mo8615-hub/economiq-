/** Central branding. Change these values to rebrand the whole platform. */
export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? 'ECONOMIQ',
  shortName: process.env.NEXT_PUBLIC_BRAND_SHORT ?? 'Economiq',
  tagline: 'Think like an economist. Write like a top-band candidate.',
  description:
    'AI-powered revision for Pearson Edexcel A level Economics A (9EC0): original practice papers, examiner-style marking and a personal mistake bank.',
  qualification: 'Pearson Edexcel A level Economics A (9EC0)',
  themeColor: '#05060a',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? '',
} as const;

export const DISCLAIMERS = {
  generatedPaper: 'ORIGINAL AI-GENERATED PRACTICE PAPER – NOT AN OFFICIAL PEARSON EXAMINATION.',
  marking:
    'AI marking is indicative only. It is not an official Pearson examiner decision and may differ from the mark a qualified examiner would award.',
  independence:
    'ECONOMIQ is an independent revision platform and is not affiliated with, endorsed by or sponsored by Pearson Education Ltd. "Pearson" and "Edexcel" are trademarks of Pearson Education Ltd.',
  syntheticData: 'Data in this paper is synthetic (invented for practice) unless a source is explicitly stated.',
} as const;
