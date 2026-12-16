const icons={
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h.25M8 17h1m3 0h1"/>',
  pin:'<path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  down:'<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  check:'<path d="m4 12 5 5 11-11"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2.5"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  phone:'<path d="M4.5 2.5H8l2 5-2.6 2.6a17 17 0 0 0 6.5 6.5l2.6-2.6 5 2v3.5c0 1.3-.9 2.1-2.1 2C11 20.7 3.3 13 2.5 4.6a2 2 0 0 1 2-2.1Z"/>',
  gallery:'<rect x="6" y="3" width="15.5" height="15" rx="2"/><path d="m6.5 14 4-4 3.5 3.5 2.5-2.5 4.5 4.5M2.5 7v12A2.5 2.5 0 0 0 5 21.5h12"/><circle cx="16" cy="7.5" r="1.1"/>',
  leaf:'<path d="M4 20c3-7 7-8 12-12M5.8 16.8C.3 5.8 15.8 5.9 20.8 3c-1 7.2-1.1 18.8-13.1 15M10 13l.7-4.4M10 13l5-.3"/>',
  lotus:'<path d="M12 20.5c-7-6-4.7-12.2 0-18 4.7 5.8 7 12 0 18ZM8 10C6 8 4.4 7.2 2.5 6.7c0 6.8 2.2 13 9.5 13.8 7.3-.8 9.5-7 9.5-13.8C19.6 7.2 18 8 16 10M3.8 14.5.7 14c1.5 4.4 4.1 7.4 11.3 6.5 7.2.9 9.8-2.1 11.3-6.5l-3.1.5"/>',
  drop:'<path d="M12 2c-2.2 4-7.4 9.1-7.4 13a7.4 7.4 0 0 0 14.8 0C19.4 11.1 14.2 6 12 2Z"/><path d="M8 15c0 1.9 1.4 3.5 3.3 3.8"/>',
  chat:'<path d="M21.5 11.5c0 5.1-4.2 9-9.5 9-1.3 0-2.8-.2-4.1-.9L2 21l1.5-5.4c-.6-1.1-1-2.8-1-4.1a9.5 9 0 0 1 19 0Z"/><path d="M7.5 10H16M7.5 14h5.2"/>',
  sun:'<path d="M2 18h20M6 21h12M5.5 15a6.5 6.5 0 0 1 13 0M12 2v3M2 6l2.5 2.5M22 6l-2.5 2.5M1 13h1.5M23 13h-1.5"/>'
};
export const ico=(key,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key==='lotus'?1.05:1.6}" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</svg>`;
export const ornament=`<span class="ornament" aria-hidden="true">${ico('lotus',34)}</span>`;

// Broken strokes and fine bristles around the mission portrait.
export const brush=`<svg class="brush" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
<g fill="currentColor">
<path d="M354 30C174-4 12 131 17 306c1 75 40 158 98 200l-16-18c39 40 101 65 157 71l-12-5c39 10 114 3 147-12l-9 7c66-23 146-86 169-171-34 78-93 132-175 149 80-25 135-77 160-134-30 53-65 84-116 108-41 18-75 27-128 21l18-2C139 515 42 361 82 206l-6 8C108 109 196 45 320 36l-20-1Z"/>
<path d="M174 70C373-58 598 147 564 339l7-20c0 61-41 128-73 154l16-23c-25 34-56 54-80 63 86-66 116-142 97-245l6 16C520 137 398 33 258 49l28-5c-41 0-72 12-112 26Z"/>
<path d="M26 330C5 187 138 52 250 54 122 80 50 188 48 290l-6-24 4 60Zm322 200c106-15 197-115 202-208-4 116-104 203-202 208Z"/>
</g><g fill="none" stroke="currentColor" stroke-linecap="round">
<path stroke-width="3" d="M347 20C160-7-10 163 31 336M46 398c50 135 227 225 381 135M455 110C383 43 284 28 181 83M572 345C606 172 453 35 371 32"/>
<path d="M121 442C-6 297 91 73 279 51M151 503c124 92 329 49 391-101M481 102C378-4 219-2 109 97"/>
<path stroke-width="5" stroke-dasharray="67 12 17 5 3 9 110 72" d="M375 35A271 271 0 1 1 268 29"/>
</g></svg>`;

