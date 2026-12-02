import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';
import { BRAND, DISCLAIMERS } from '@/config/brand';
export const metadata: Metadata = { title: 'Terms' };
export default function Page() {
  return (
    <LegalPage title="Terms of use">
      <p>{BRAND.name} is a free revision tool. By creating an account you agree to use it for your own learning and not to misuse or overload the service.</p>
      <h2>Independence</h2>
      <p>{DISCLAIMERS.independence}</p>
      <h2>AI-generated content</h2>
      <p>Practice papers are original and AI-generated. They are labelled “{DISCLAIMERS.generatedPaper}” {DISCLAIMERS.marking} Data in generated papers is synthetic unless a source is stated.</p>
      <h2>Free launch and limits</h2>
      <p>All core features are free. Daily AI usage limits are shown on your Profile page and apply to everyone equally. We will never charge you without clear, explicit consent.</p>
    </LegalPage>
  );
}
