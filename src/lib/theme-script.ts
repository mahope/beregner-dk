/**
 * Inline script for <head>: applies the stored or system theme before first
 * paint, so dark-mode readers never see a light flash. Kept tiny and
 * dependency-free; ThemeProvider takes over after hydration.
 */
export const THEME_STORAGE_KEY = "theme";

export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||((!t||t==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(_){}})();`;
