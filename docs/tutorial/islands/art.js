// Authored tile art, rasterized once by the browser through Maverick's sprite loader.
const hex = 'M50 2 98 29V83L50 110 2 83V29Z'
const island = `
  <ellipse cx="50" cy="69" rx="36" ry="18" fill="#49c3b2"/>
  <ellipse cx="50" cy="65" rx="32" ry="17" fill="#f6cd82"/>
  <ellipse cx="50" cy="60" rx="27" ry="15" fill="#49956b"/>
  <path d="M28 63l-5-11 8 6 1-11 4 12 6-5-4 9M63 65l-2-13 6 7 9-8-4 14" fill="#a1d979"/>`
const light = lit => island + `
  <path d="M37 64h26l-4-19H41Z" fill="#985645"/>
  <path d="M41 61h17l-3-16H44Z" fill="#ed9664"/>
  <path d="M34 46H66L50 34Z" fill="#362d49"/>
  <circle cx="50" cy="33" r="15" fill="${lit ? '#ffd051' : '#183951'}" stroke="#ffd579" stroke-width="3"/>
  <path d="M50 21l3 9 8 3-8 3-3 9-3-9-8-3 8-3Z" fill="${lit ? '#fffcea' : '#ffa950'}"/>
  ${lit ? '<path d="M38 72l8 7 17-16" fill="none" stroke="#fff" stroke-width="5"/>' : ''}`
const water = (x, tone) => `
  <path d="${hex}" fill="${tone}" stroke="#21697b" stroke-width="2"/>
  <path transform="translate(${x} 0)" d="M19 48q6 5 12 0t12 0m7 21q6 5 12 0t12 0" stroke="#3e98a2" fill="none" stroke-width="3"/>`
const sprites = {
  still: water(0, '#12566b'),
  swell: water(6, '#10536b'),
  rock: water(0, '#15495c') + `
    <path d="M12 73L34 42 43 47 54 26 82 72 60 80 38 77Z" fill="#122638"/>
    <path d="M20 65L34 42 37 59 28 67M38 57L54 26 52 49 65 58 48 62M63 69L72 55 82 68" fill="#65869b"/>
    <path d="M17 77q9 6 18 0m20 5q9 6 18 0" stroke="#75cdcc" fill="none" stroke-width="3"/>`,
  unlit: water(0, '#12566b') + light(false),
  lit: water(0, '#12566b') + light(true),
  harbor: water(0, '#12566b') + island + `
    <path d="M38 64L43 27H57L62 64Z" fill="#fff7e2"/>
    <path d="M39 54H61L59 44H41ZM35 25H65L50 13Z" fill="#ef674c"/>
    <path d="M41 25H59V37H41Z" fill="#ffe690" stroke="#5d3740" stroke-width="3"/>`,
  choice: `<path d="${hex}" fill="#88ffee" fill-opacity=".2" stroke="#89ffec" stroke-width="4"/>`,
  boat: `
    <ellipse cx="50" cy="77" rx="31" ry="9" fill="#133147"/>
    <path d="M20 64H81L67 78H31Z" fill="#fa7752" stroke="#362d49" stroke-width="3"/>
    <path d="M49 18V64M27 70H73" stroke="#573744" stroke-width="4"/>
    <path d="M45 23L19 59H45ZM53 31V59H78Z" fill="#fff8dc" stroke="#624244" stroke-width="2"/>
    <path d="M49 14L68 20 49 26Z" fill="#ff8961"/>`
}

export function loadArt(manager) {
  for (const [key, body] of Object.entries(sprites)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="224" viewBox="0 0 100 112">${body}</svg>`
    manager.addSource(key, 'data:image/svg+xml,' + encodeURIComponent(svg))
  }
  return manager.preload()
}
