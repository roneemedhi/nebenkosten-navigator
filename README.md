# Nebenkosten Navigator

Free, private, on-device check of a German service-charge statement (Nebenkostenabrechnung) for tenants in Germany. Enter the headline numbers and any doubtful line items, see the potentially disputable amount in euros with the legal basis for each finding, and generate a German objection letter (Einwendungen) to edit and send.

🚀 **Live Interactive Demo:** [Launch App](https://nebenkosten.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

## What it checks

- Delivery deadline: statement within 12 months after the accounting period ends, § 556 Abs. 3 BGB, plus your 12-month objection deadline.
- Non-allocable items: administration, repairs and maintenance, bank fees, vacancy costs, reserves, smoke-alarm purchase, against § 1 Abs. 2 and § 2 BetrKV.
- Heating split: 50 to 70 percent by measured consumption, § 7 HeizkostenV, with the 15 percent cut under § 12 HeizkostenV when billing is not consumption-based.
- Billed area versus real flat size, arithmetic of share minus advances versus amount demanded, and year-on-year item spikes over 20 percent.
- Conservative disputable total, no double counting when a late statement already puts the whole back-payment in question.

Orientation only, not legal advice.

## Run locally

```bash
npm start
# open http://localhost:4173
npm test
```

No build step, no dependencies, no payments, no uploads. Input stays in the browser local storage on the user's device. English by default with a German language switcher, dark and light themes, responsive phone, tablet and desktop layouts, reduced-motion support, and an original draggable 3D apartment building whose floors light up with findings.

Admin: includes https://auth.productbyronee.me/admin-check.js, admin account roneemedhi@gmail.com with full access and no payments, password only in Secure Vault and server-side salted hash, never in this repo.

## Sources for the rules

- § 556 BGB, https://www.gesetze-im-internet.de/bgb/__556.html
- § 2 BetrKV, https://www.gesetze-im-internet.de/betrkv/__2.html
- CONNY service-charge check guide, https://conny.de/en/rent/tenant-protection/service-charge-statement-check
- Finanztip provider comparison, https://www.finanztip.de/nebenkostenabrechnung/

## Licence

MIT
