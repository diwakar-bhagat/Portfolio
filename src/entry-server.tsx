import { renderToString } from "react-dom/server";
import App from "./App";

// Build-time render of the page, so search engines and link previews get the real text in the HTML.
export const render = () => renderToString(<App />);
