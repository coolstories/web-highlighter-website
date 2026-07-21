# Web Highlighter — Marketing Site

Hand-crafted static marketing site for the [Web Highlighter Chrome extension](https://chromewebstore.google.com/detail/web-highlighter-highlight/iidnjopbpjceklnlhcgagghohffaingn).

No build step, no dependencies — pure HTML/CSS/JS.

## Pages

| Path | Purpose |
|---|---|
| `/` | Homepage — hero with animated browser demo, live try-it highlighter, features, AI section, real Chrome Web Store reviews, FAQ |
| `/billing/` | Pricing — Free vs Pro ($2.99/mo or $29.99/yr), monthly/yearly toggle, 2-week-trial messaging |
| `/billing/success/` | Post-checkout confirmation (confetti included) |
| `/billing/cancel/` | Post-cancellation confirmation (no more charges, what happens next, win-back nudge) |
| `/welcome/` | Post-install onboarding (the extension opens `/welcome` after install) — a pen animation highlights the headline on load |
| `/privacy-policy.html` | Privacy policy |

## Deploying

Any static host works — drag the folder into Netlify, or:

- **Vercel**: `vercel --prod` from this directory
- **Netlify**: `netlify deploy --prod --dir .`
- **GitHub Pages**: Settings → Pages → deploy from `main` branch root

The folder-style pages (`billing/index.html`, etc.) give clean `/billing` URLs on every host.

## Wiring direct web checkout (optional)

`billing/index.html` has a `CHECKOUT` object at the bottom. Paste Stripe Payment Links into `monthly` / `yearly` to make the Pro button open checkout directly; left empty, it walks users through upgrading inside the extension popup.
