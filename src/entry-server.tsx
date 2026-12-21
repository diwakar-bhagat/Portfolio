import { renderToString } from "react-dom/server";
import { Sandbox } from "./pages/Sandbox";
import { CaseStudy } from "./pages/CaseStudy";
import { Movie } from "./pages/Movie";
import { ARTICLE, ReadmeArticle } from "./pages/ReadmeArticle";
import { cases } from "./data/cases";
export { renderHeader, renderFooter } from "./readme/render";
export { renderScene, renderGarden } from "./readme/art";
export { renderSnake } from "./readme/snake";
export { sceneWestern, sceneBulletTime, sceneDuel, sceneSteel } from "./readme/cinema/scenes";
export { header, coldOpen, titleCard, seaPage, facePage, answerPage, credits, footer } from "./readme/cinema/pages";
export { profileReadme, PAGES, ABOUT, WORK, CONNECT, LINKS } from "./readme/profile";
export { tab as navTab, chip as navChip, scene as navScene, cookedHeader, cooked, profileCard, madeCard, madeHeader, findHeader } from "./readme/cinema/panels";
import contribs from "./data/contribs.json";
export { contribs };

// Build-time render of the pages, so search engines and link previews get the real text in the HTML.
export const render = () => renderToString(<Sandbox />);
export { cases };
export const renderMovie = () => renderToString(<Movie />);
export { FILM } from "./readme/profile";
export const renderArticle = () => renderToString(<ReadmeArticle />);
export { ARTICLE };
export const renderCase = (slug: string) => {
  const c = cases.find((x) => x.slug === slug);
  if (!c) throw new Error(`no case study "${slug}"`);
  return renderToString(<CaseStudy c={c} />);
};
