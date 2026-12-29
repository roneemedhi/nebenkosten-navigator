# Nebenkosten Navigator

Free on-device checker for German Nebenkostenabrechnung statements, with the disputable amount, legal citations and a German objection letter.

🚀 **Live Interactive Demo:** [Launch App](https://nebenkosten.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

![Nebenkosten Navigator checker with statement findings and disputable amount](docs/preview-desktop.jpg)

![Phone preview](docs/preview-phone.jpg)

## Overview

Free on-device checker for German Nebenkostenabrechnung statements, with the disputable amount, legal citations and a German objection letter.

## Who it is for

Tenants in Germany who have received a service-charge statement and want to check it before paying or objecting.

## Key Capabilities

- Delivery deadline check, statement within 12 months after the accounting period ends, § 556 Abs. 3 BGB, plus your 12-month objection deadline
- Non-allocable items such as administration, repairs, bank fees and vacancy costs, against § 1 Abs. 2 and § 2 BetrKV
- Heating split check, 50 to 70 percent by measured consumption under § 7 HeizkostenV, with the 15 percent cut under § 12 HeizkostenV
- Billed area versus real flat size, arithmetic checks, and year-on-year item spikes over 20 percent
- Conservative disputable total with no double counting, and a German objection letter to edit and send
- English by default with a German switcher, dark and light themes, reduced-motion support, and a draggable 3D apartment building whose floors light up with findings

## Status and notes

Orientation only, not legal advice. Rule sources: § 556 BGB and § 2 BetrKV on gesetze-im-internet.de, plus CONNY and Finanztip guides to checking service-charge statements.

## Tech Stack

HTML with JavaScript and CSS. No build step, no dependencies, no uploads. Input stays in browser local storage on your device.

## Quickstart

```bash
git clone https://github.com/roneemedhi/nebenkosten-navigator.git
cd nebenkosten-navigator
npm start
# open http://localhost:4173
npm test
```

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first and keep changes focused. Never commit secrets or personal information.

## Licence

MIT, see [LICENSE](LICENSE).
