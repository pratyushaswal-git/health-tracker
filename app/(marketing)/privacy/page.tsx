import type { Metadata } from 'next'
import { LegalShell, Section } from '../_components/legal-shell'

export const metadata: Metadata = {
  title: 'Privacy Policy — Health Tracker',
  description: 'What Health Tracker collects, why, and how it is protected.',
}

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" effective="3 June 2026">
      <Section>
        <p>
          Health Tracker is a free, self-hosted personal health tool operated by Pratyush
          Aswal. This Privacy Policy explains what data the Service collects, why, where
          it is stored, who can access it, and the rights you have over it. It reflects
          exactly how the app actually works — there are no hidden trackers.
        </p>
      </Section>

      <Section>
        <h2>1. Data we collect</h2>
        <p>We only collect what is needed to make the app work for you:</p>
        <ul>
          <li><strong>Account credentials</strong> — your email address and a password
            (hashed by Supabase Auth; we never see the plaintext).</li>
          <li><strong>Profile information</strong> — name, age, sex, height, weight,
            fitness goal, activity level, and your calculated daily targets.</li>
          <li><strong>Tracker logs</strong> — every entry you make: water, meals,
            workouts, sleep, weight, body measurements, energy, meditation, supplement
            doses, and any custom foods you add.</li>
          <li><strong>Push subscription</strong> — if and only if you enable daily
            reminders, your browser&apos;s push endpoint and VAPID keys are stored so the
            server can send notifications. You can revoke this at any time.</li>
          <li><strong>Server logs</strong> — Vercel and Supabase log request metadata
            (IP, user agent, status code) for short retention periods as part of normal
            operations.</li>
        </ul>
      </Section>

      <Section>
        <h2>2. Data we deliberately do NOT collect</h2>
        <ul>
          <li>No analytics SDKs (no Google Analytics, no Mixpanel, no Segment).</li>
          <li>No advertising or marketing identifiers.</li>
          <li>No cross-site tracking pixels.</li>
          <li>No location data.</li>
          <li>No contacts, photos, or device sensors.</li>
          <li>No Apple HealthKit, Google Fit, or Samsung Health reads.</li>
        </ul>
      </Section>

      <Section>
        <h2>3. How we use your data</h2>
        <p>Exclusively to operate the Service for you:</p>
        <ul>
          <li>Render your dashboard, charts, and history.</li>
          <li>Compute your daily targets (BMR, TDEE, macros, water goal).</li>
          <li>Calculate streaks, weekly recaps, and personal bests from your own logs.</li>
          <li>Send your daily push reminder if you have opted in.</li>
          <li>Restore your account on sign-in across devices.</li>
        </ul>
        <p>
          We do not use your data for advertising, profiling, or model training. Your data
          is never sold or shared with third parties for marketing purposes.
        </p>
      </Section>

      <Section>
        <h2>4. Where your data is stored</h2>
        <ul>
          <li><strong>Database & authentication:</strong> Supabase (Postgres),
            ap-south-1 region (Mumbai, India).</li>
          <li><strong>App hosting & serverless functions:</strong> Vercel, bom1 region
            (Mumbai, India).</li>
          <li><strong>Static assets (CSS, JS, images):</strong> Vercel&apos;s global CDN.
            No personal data is on the edge — only public app assets.</li>
        </ul>
      </Section>

      <Section>
        <h2>5. Third-party processors</h2>
        <ul>
          <li>
            <strong>Supabase Inc.</strong> — database, authentication, and storage. Privacy
            policy:{' '}
            <a href="https://supabase.com/privacy" target="_blank" rel="noopener">supabase.com/privacy</a>
          </li>
          <li>
            <strong>Vercel Inc.</strong> — hosting and edge functions. Privacy policy:{' '}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener">vercel.com/legal/privacy-policy</a>
          </li>
          <li>
            <strong>USDA FoodData Central</strong> — public US-government food database
            used for ingredient search. Only the search string you type is sent; no
            account information, no PII. API documentation:{' '}
            <a href="https://fdc.nal.usda.gov/api-guide" target="_blank" rel="noopener">fdc.nal.usda.gov/api-guide</a>
          </li>
          <li>
            <strong>Web Push (browser vendor)</strong> — if you enable reminders, the
            push server (operated by Apple/Google/Mozilla depending on your browser)
            routes notifications. We only send the message; we do not learn your device.
          </li>
        </ul>
      </Section>

      <Section>
        <h2>6. Data isolation between users</h2>
        <p>
          Every table in the database is protected by Postgres Row-Level Security. Each
          query, including queries made by the operator, is automatically scoped to the
          authenticated user&apos;s ID. Another user cannot read your rows — not by
          accident, not by a bug in app code, not by guessing identifiers.
        </p>
      </Section>

      <Section>
        <h2>7. Cookies</h2>
        <p>
          The only cookie set by the Service is the Supabase authentication session
          cookie, which is strictly necessary to keep you signed in. There are no
          analytics, marketing, or advertising cookies, so no consent banner is required
          in most jurisdictions.
        </p>
      </Section>

      <Section>
        <h2>8. Push notifications</h2>
        <p>
          Push reminders are entirely opt-in via{' '}
          <strong>Profile → Reminders</strong>. If you do not enable them, no push
          subscription is created and no reminder data is stored. If you do enable
          them and later change your mind, you can disable them from the same screen,
          and the subscription is deleted from our database. You can also revoke
          permission from your browser or device settings.
        </p>
      </Section>

      <Section>
        <h2>9. Your rights</h2>
        <ul>
          <li>
            <strong>Access & portability.</strong> Download a complete JSON dump of every
            row associated with your account from <strong>Profile → Export my data</strong>.
          </li>
          <li>
            <strong>Correction.</strong> Edit your profile fields, daily targets, and any
            logged entry directly in the app.
          </li>
          <li>
            <strong>Deletion of tracker data.</strong> Use{' '}
            <strong>Profile → Danger zone → Clear all data</strong> to wipe every
            tracker row associated with your account.
          </li>
          <li>
            <strong>Deletion of your account.</strong> Email{' '}
            <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a>{' '}
            from the address on your account and we will delete it.
          </li>
        </ul>
      </Section>

      <Section>
        <h2>10. Retention</h2>
        <p>
          Account data is kept for as long as your account is active. Deletions performed
          through the in-app controls are immediate and unrecoverable; there is no soft
          delete. Push subscriptions that fail repeatedly (HTTP 404/410) are automatically
          pruned during the daily reminder job.
        </p>
      </Section>

      <Section>
        <h2>11. Security</h2>
        <ul>
          <li>HTTPS/TLS on every connection.</li>
          <li>Passwords hashed by Supabase Auth (Argon2 / bcrypt — provider managed).</li>
          <li>Row-Level Security on every table.</li>
          <li>VAPID-signed Web Push (no anonymous sends).</li>
          <li>Service-role keys never exposed to the browser; only the cron endpoint uses
            them on the server.</li>
          <li>Authorization on the cron route is gated by a shared secret known only to
            the deployment.</li>
        </ul>
      </Section>

      <Section>
        <h2>12. Children</h2>
        <p>
          The Service is not directed to children under 16, and we do not knowingly
          collect personal information from anyone under 16. If you believe a child has
          created an account, please contact us so we can remove it.
        </p>
      </Section>

      <Section>
        <h2>13. International data transfers</h2>
        <p>
          Personal data is stored exclusively in ap-south-1 (Mumbai, India). Static assets
          served from Vercel&apos;s CDN may be cached at edge locations closer to you, but
          they contain no personal data.
        </p>
      </Section>

      <Section>
        <h2>14. Changes to this policy</h2>
        <p>
          Material changes will be announced inside the app. The effective date at the top
          of this page will be updated whenever the policy changes.
        </p>
      </Section>

      <Section>
        <h2>15. Contact</h2>
        <p>
          For privacy questions, data requests, or account deletion, email{' '}
          <a href="mailto:pratyush.aswal@gmail.com">pratyush.aswal@gmail.com</a>.
        </p>
      </Section>
    </LegalShell>
  )
}
