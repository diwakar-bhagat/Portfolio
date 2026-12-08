import { renderToString } from "react-dom/server";
import App from "./App";
import { CaseStudy } from "./pages/CaseStudy";
import { cases } from "./data/cases";
export { renderHeader, renderFooter } from "./readme/render";
export { renderScene, renderGarden } from "./readme/art";
export { sceneWestern, sceneBulletTime, sceneDuel, sceneSteel } from "./readme/cinema/scenes";
import contribs from "./data/contribs.json";
export { contribs };
export { profileReadme } from "./readme/profile";

// Build-time render of the pages, so search engines and link previews get the real text in the HTML.
export const render = () => renderToString(<App />);
export { cases };
export const renderCase = (slug: string) => {
  const c = cases.find((x) => x.slug === slug);
  if (!c) throw new Error(`no case study "${slug}"`);
  return renderToString(<CaseStudy c={c} />);
};
