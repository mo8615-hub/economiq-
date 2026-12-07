import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';
import { BRAND } from '@/config/brand';
export const metadata: Metadata = { title: 'Privacy notice' };
export default function Page() {
  return (
    <LegalPage title="Privacy notice">
      <p>{BRAND.name} is designed for students, so we collect as little as possible. This notice explains what we store and why. It should be reviewed by the operator of this service before public launch.</p>
      <h2>What we store</h2>
      <ul>
        <li>Your email address, a display name of your choice and a securely hashed password (argon2id). We never store your password itself.</li>
        <li>Optional exam year and study preferences.</li>
        <li>Your revision activity, flashcard progress, bookmarks, generated papers, typed answers, marking reports and mistake history — so your progress is saved.</li>
        <li>Tutor conversations, so you can return to them. You can delete them at any time.</li>
      </ul>
      <h2>What we do not store</h2>
      <ul>
        <li>Photos and PDFs you upload for handwriting recognition are processed in memory and <strong>are not kept</strong>. Only the text you confirm is saved.</li>
        <li>No date of birth, school, address, phone number or payment details.</li>
        <li>No advertising or third-party tracking cookies. We use one essential, httpOnly session cookie.</li>
      </ul>
      <h2>AI processing</h2>
      <p>To generate papers, mark answers, read handwriting and answer tutor questions, the relevant text or images are sent to the AI service this site uses: Anthropic&apos;s Claude API or GroqCloud. These services process the request to return a reply; they are not told who you are. Do not include personal information in your answers or uploads.</p>
      <p>If you ask to reset your password, your email address and a one-time link are sent to our email delivery provider (Resend) solely to deliver that email. The link expires after 30 minutes and only a scrambled (hashed) copy of it is stored.</p>
      <h2>Your rights</h2>
      <ul>
        <li>Download all your data as JSON from Profile → Export my data.</li>
        <li>Delete your account and all associated data permanently from Profile → Delete account.</li>
      </ul>
      <h2>Retention</h2>
      <p>Data is kept while your account exists. Expired sign-in sessions are removed automatically. Deleting your account removes your data from the live database immediately.</p>
    </LegalPage>
  );
}
