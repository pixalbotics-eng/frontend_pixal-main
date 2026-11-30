export const THEME_KEY = 'pb-theme';

/** Inline pre-paint script: applies the saved theme (or the OS preference)
 *  before first paint so there is no flash. Static string, no user input. */
export const themeInitScript = `(function(){try{if(location.pathname.indexOf('/admin')===0)return;var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`;
