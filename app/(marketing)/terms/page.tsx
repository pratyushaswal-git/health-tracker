import type { Metadata } from 'next'
import { LegalShell, Section } from '../_components/legal-shell'

export const metadata: Metadata = {
  title: 'Terms of Use — Health Tracker',
  description: 'The terms that govern your use of Health Tracker.',
}

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Use" effective="3 June 2026">
      <Section>
        <p>
          These Terms of Use (the &quot;Terms&quot;) govern your access to and use of Health Tracker
          (the &quot;Service&quot;), a free progressive web app for personal health and fitness
          tracking operated by Pratyush Aswal (&quot;we&quot;, &quot;us&quot;, &quot;the operator&quot;).
          By creating an account or otherwise using the Service, you agree to these Terms.
          If you do not agree, do not use the Service.
        </p>
      </Section>

      <Section>
        <h2>1. The Service</h2>
        <p>
          Health Tracker is a free, self-service web application that lets you log and review
          personal health data — water intake, meals, workouts, sleep, weight, body
          measurements, energy, meditation, and supplements. It is not a medical device,
          and it does not provide medical, nutritional, or clinical advice.
        </p>
      </Section>

      <Section>
        <h2>2. Eligibility</h2>
        <p>
          The Service is intended for individuals aged 16 and older. By using the Service,
          you confirm that you are at least 16 and have the legal capacity to enter into
          these Terms.
        </p>
      </Section>

      <Section>
        <h2>3. Your account</h2>
        <ul>
          <li>You must provide accurate information when signing up.</li>
          <li>You are responsible for keeping your password confidential.</li>
          <li>You are responsible for all activity that occurs under your account.</li>
          <li>Notify us promptly at the contact below if you suspect unauthorised use.</li>
        </ul>
      </Section>

      <Section>
        <h2>4. Acceptable use</h2>
        <p>You agree NOT to:</p>
        <ul>
          <li>Use the Service in any way that violates applicable law.</li>
          <li>Attempt to access another user&apos;s account or data.</li>
          <li>Reverse engineer, probe, or test the security of the Service except as
            permitted by law.</li>
          <li>Use automated means (bots, scrapers, crawlers) to access the Service.</li>
          <li>Overload, abuse, or attempt to disrupt the Service or its underlying
            infrastructure (Supabase, Vercel, USDA FoodData Central).</li>
          <li>Upload content that is unlawful, abusive, or that infringes third-party rights.</li>
        </ul>
      </Section>

      <Section>
        <h2>5. Health disclaimer</h2>
        <p>
          The Service is provided for informational and self-tracking purposes only. Any
          calculated targets (including BMR, TDEE, daily calorie, macro and water targets)
          are based on widely used estimation formulas (Mifflin–St Jeor) and are NOT a
          substitute for professional medical, nutritional, or fitness advice. Consult a
          qualified professional before making changes to your diet, exercise routine,
          supplementation, or medical treatment based on data shown in the Service.
        </p>
        <p>
          You use the Service entirely at your own risk and assume full responsibility for
          any decisions you make based on information it displays.
        </p>
      </Section>

      <Section>
        <h2>6. Your content</h2>
        <p>
          You retain ownership of all data you enter into the Service (profile information,
          tracker logs, custom foods, etc.). You grant us a limited, non-exclusive,
          royalty-free licence to store, process, and display that data solely for the
          purpose of operating the Service for you. We do not sell your data, share it with
          advertisers, or use it to train machine-learning models.
        </p>
      </Section>

      <Section>
        <h2>7. Availability and changes</h2>
        <p>
          The Service is provided on a best-effort basis and runs on free-tier infrastructure
          (Supabase, Vercel). We do not guarantee uptime, response time, or freedom from
          errors. We may modify, suspend, or discontinue the Service (or any feature) at any
          time, with reasonable notice posted in-app where possible.
        </p>
      </Section>

      <Section>
        <h2>8. Termination</h2>
        <p>
          You may delete your tracker data at any time from{' '}
          <strong>Profile → Danger zone → Clear all data</strong>, and you may request
          full account deletion by emailing us at the address below. We may suspend or
          terminate your account if you breach these Terms or abuse the Service.
        </p>
      </Section>

      <Section>
        <h2>9. Disclaimer of warranties</h2>
        <p>
          The Service is provided &quot;as is&quot; and &quot;as available&quot;, without warranty of any
          kind, express or implied, including warranties of merchantability, fitness for a
          particular purpose, accuracy, or non-infringement.
        </p>
      </Section>

      <Section>
        <h2>10. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, the operator shall not be liable for any
          indirect, incidental, special, consequential, or punitive damages, or for any loss
          of data, profits, or business arising out of or in connection with your use of the
          Service. Because the Service is provided free of charge, the operator&apos;s aggregate
          liability to you shall not exceed ₹0 (zero rupees).
        </p>
      </Section>

      <Section>
        <h2>11. Indemnification</h2>
        <p>
          You agree to indemnify and hold harmless the operator from any claim or demand
          arising out of your breach of these Terms, your misuse of the Service, or your
          violation of any third-party right.
        </p>
      </Section>

      <Section>
        <h2>12. Changes to these Terms</h2>
        <p>
          We may update these Terms from time to time. Material changes will be announced
          inside the app. Continued use of the Service after the effective date of a change
          constitutes acceptance of the new Terms.
        </p>
      </Section>

      <Section>
        <h2>13. Governing law</h2>
        <p>
          These Terms are governed by the laws of the Republic of India, without regard to
          conflict-of-laws principles. Any dispute arising under or related to these Terms
          shall be subject to the exclusive jurisdiction of the competent courts in India.
        </p>
      </Section>

      <Section>
        <h2>14. Contact</h2>
        <p>
          Questions about these Terms?{' '}
          <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a>
        </p>
      </Section>
    </LegalShell>
  )
}
