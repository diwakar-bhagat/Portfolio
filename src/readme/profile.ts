// The GitHub profile README (github.com/diwakar-bhagat), generated from the site's data so the two
// never disagree. The drawings are served by the site: the header is a static SVG, the footer is
// filled with the live visit count by functions/readme/[file].js.
import { site } from "../data/site";

const SITE = "https://diwakarbhagat.com";
const picture = (name: string, alt: string, w: number, h: number) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${SITE}/readme/${name}-dark.svg">
  <img src="${SITE}/readme/${name}-light.svg" alt="${alt}" width="${w}" height="${h}">
</picture>`;

export function profileReadme(): string {
  return `<a href="${SITE}">
${picture("header", site.name, 830, 100)}
</a>

${site.about}

- **Pine Labs payments on Odoo 19 POS**, live in 6 stores, 150–200 bills a store a day. [Case study](${SITE}/work/pine-labs-odoo)
- **HireOX.AI**, AI mock interviews with scored answers, about 10 paying users. [hireox.in](https://hireox.in) · [Case study](${SITE}/work/hireox)
- **TruTrace**, checks LLM answers against their sources: 38/70 → 55/70 correct in internal runs. [Case study](${SITE}/work/trutrace)

Open to freelance and full-time work in AI and software engineering.
[diwakarbhagat.pro@gmail.com](mailto:diwakarbhagat.pro@gmail.com) · [+91 70489 80055](tel:+917048980055) · [diwakarbhagat.com](${SITE})

${picture("foot", "Visits to diwakarbhagat.com", 830, 104)}

<!-- Generated from github.com/diwakar-bhagat/Portfolio (src/readme). Edit there, not here. -->
`;
}
