/** 固定云海与飞鸟。光源跟随深浅主题，云层自然过渡到卡片底色。 */
export function skyIllustration(dark: boolean) {
  return `<svg class="sky" viewBox="0 0 480 340" fill="none" aria-hidden="true">
  <defs>
    <radialGradient id="halo">
      <stop stop-color="${dark ? '#c5ceff' : '#fff4cd'}" stop-opacity=".96"/>
      <stop offset=".45" stop-color="${dark ? '#b6c5ff' : '#ffe7b2'}" stop-opacity=".42"/>
      <stop offset="1" stop-color="${dark ? '#919ceb' : '#ffedc8'}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mist" x2="0" y2="1">
      <stop stop-color="var(--cloud)"/>
      <stop offset=".83" stop-color="var(--cloud-shadow)"/>
    </linearGradient>
    <linearGradient id="haze" x2="0" y2="1">
      <stop stop-color="var(--cloud-shadow)"/>
      <stop offset="1" stop-color="var(--paper)"/>
    </linearGradient>
    <path id="bird" d="M-21-7C-12-7-5-4 0 1C5-4 12-7 21-7C9-4 6 0 1 6Q0 7-1 6C-6 0-9-4-21-7" fill="currentColor"/>
  </defs>
  <circle cx="302" cy="153" r="158" fill="url(#halo)" opacity="${dark ? '.48' : '1'}"/>
  ${dark
    ? '<path fill="#fff4d4" d="M320 105A50 50 0 1 0 349 169A43 43 0 0 1 320 105"/>'
    : '<circle cx="302" cy="153" r="56" fill="#fffce2"/>'}
  <path fill="url(#mist)" opacity=".62" d="M0 208Q55 172 99 195Q125 188 150 206Q196 184 224 206Q262 199 284 217Q322 181 359 192Q380 155 417 165Q446 122 480 133V340H0Z"/>
  <g color="${dark ? '#e2edff' : '#507fa2'}">
    <use href="#bird" transform="translate(126 160) rotate(-12) scale(.48)" opacity=".64"/>
    <use href="#bird" transform="translate(169 138) rotate(8) scale(.72)" opacity=".8"/>
    <use href="#bird" transform="translate(213 165) rotate(-9)"/>
    <use href="#bird" transform="translate(232 129) rotate(-13) scale(.51)" opacity=".83"/>
    <use href="#bird" transform="translate(261 101) rotate(6) scale(.32)" opacity=".72"/>
  </g>
  <path fill="url(#mist)" d="M0 221Q45 184 90 213Q127 203 153 237Q173 222 205 236Q247 211 287 235Q314 212 342 220Q364 177 408 191Q436 153 480 165V340H0Z"/>
  <path fill="url(#haze)" d="M0 254Q62 223 104 264Q135 243 168 269Q216 243 250 270Q276 255 305 269Q329 231 377 240Q400 201 441 214Q459 195 480 194V340H0Z"/>
  <path fill="var(--paper)" d="M0 278Q61 243 115 292Q166 278 196 304Q230 284 263 296Q299 264 342 279Q372 248 402 262Q434 227 480 235V340H0Z"/>
</svg>`
}
