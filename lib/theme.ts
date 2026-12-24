export const THEME_KEY = "theme";

/** Runs before the first paint, so a chosen theme never flashes the other one. */
export const APPLY_CHOSEN_THEME = `try{const theme=localStorage.getItem("${THEME_KEY}");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch{}`;
