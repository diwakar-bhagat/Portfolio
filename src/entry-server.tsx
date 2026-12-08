import { renderToString } from "react-dom/server";
import App from "./App";
import { CaseStudy } from "./pages/CaseStudy";
import { Movie } from "./pages/Movie";
import { cases } from "./data/cases";
export { renderHeader, renderFooter } from "./readme/render";
export { renderScene, renderGarden } from "./readme/art";
export { sceneWestern, sceneBulletTime, sceneDuel, sceneSteel } from "./readme/cinema/scenes";
export { header, coldOpen, titleCard, seaPage, facePage, answerPage, credits, footer } from "./readme/cinema/pages";
export { profileReadme, PAGES, tabSvg, NAV_W, CHIP_W, ABOUT, WORK, CONNECT } from "./readme/profile";
export { navLabel, navScene, navIcon, fuelHeader, fuelTile, navChip } from "./readme/cinema/nav";
import contribs from "./data/contribs.json";
export { contribs };

// Build-time render of the pages, so search engines and link previews get the real text in the HTML.
export const render = () => renderToString(<App />);
export { cases };
export const renderMovie = () => renderToString(<Movie />);
export { FILM } from "./readme/profile";
export const renderCase = (slug: string) => {
  const c = cases.find((x) => x.slug === slug);
  if (!c) throw new Error(`no case study "${slug}"`);
  return renderToString(<CaseStudy c={c} />);
};
