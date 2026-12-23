export const editorBrowser = process.env.MAVERICK_CHROMIUM_PATH ?? process.env.CHROME_BIN ?? (process.platform === 'win32' ?
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome');
export const editorBrowserFlags = ['--headless=new',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]), '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run'];
