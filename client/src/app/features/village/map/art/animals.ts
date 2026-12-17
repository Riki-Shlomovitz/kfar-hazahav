/*
 * animals.ts : החיות והעננים. כל פונקציה מציירת חיה אחת סביב הנקודה (0,0),
 * והמפה מזיזה אותה בכל פריים עם transform.
 * k = מספר החיה, כדי שלא כולן ייראו אותו דבר.
 */

export function goat(k: number): string {
  const v = [['#F5EEDC', '#BFAE86'], ['#C49A6C', '#8A6640'], ['#E9E4DA', '#A9A294'], ['#5A4A3E', '#3A2E24']][k % 4];
  return `<ellipse cx="2" cy="1" rx="16" ry="5" fill="rgba(0,0,0,.16)"/><path d="M-9 -8v8M-4 -8v8M6 -8v8M10 -8v8" stroke="${v[1]}" stroke-width="3" stroke-linecap="round"/><path d="M-13 -16c-4-3-4-6-2-7" stroke="${v[1]}" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-13" rx="14" ry="8" fill="${v[0]}" stroke="${v[1]}" stroke-width="1.5"/><path d="M9 -17l6-9 6 2-3 10z" fill="${v[0]}" stroke="${v[1]}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="18.5" cy="-25" rx="6" ry="4.5" fill="${v[0]}" stroke="${v[1]}" stroke-width="1.5" transform="rotate(25 18.5 -25)"/><path d="M15 -29c-1-4 1-6 3-6M18 -29c1-4 3-5 5-4" stroke="#8A7650" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M14 -26l-5 2" stroke="${v[1]}" stroke-width="3" stroke-linecap="round"/><circle cx="20.5" cy="-26" r="1.2" fill="#2A2A24"/><path d="M22 -21c0 3-1 5-2 5" stroke="${v[1]}" stroke-width="2" fill="none"/>`;
}

export function cow(k: number): string {
  const brown = k % 3 === 2, body = brown ? '#B8763E' : '#FBF8F0', ln = brown ? '#7A4A22' : '#9A9282';
  const spots = brown ? '' : '<path d="M-12 -30c4 6 2 12-4 14-4-2-4-9-2-14zM6 -28c5 1 8 6 5 11-4 0-7-4-5-11z" fill="#3A3A36"/>';
  return `<ellipse cx="2" cy="1" rx="25" ry="7" fill="rgba(0,0,0,.16)"/><path d="M-15 -10v10M-9 -10v10M10 -10v10M16 -10v10" stroke="${ln}" stroke-width="4" stroke-linecap="round"/><path d="M-20 -24c-6 2-7 8-6 12" stroke="${ln}" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="-21" y="-30" width="40" height="21" rx="10" fill="${body}" stroke="${ln}" stroke-width="1.6"/>${spots}<path d="M15 -27l9-6 9 3-1 11-10 2z" fill="${body}" stroke="${ln}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="31" cy="-20" rx="5.5" ry="4.2" fill="#F2B8B0" stroke="${ln}" stroke-width="1.2"/><path d="M21 -32l-3-5M27 -33l2-5" stroke="#E9DFC4" stroke-width="2.4" stroke-linecap="round"/><path d="M20 -29l-6-1" stroke="${ln}" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="-27" r="1.3" fill="#2A2A24"/><ellipse cx="0" cy="-9" rx="5" ry="3" fill="#F2B8B0" opacity=".9"/>`;
}

export function chicken(k: number): string {
  const brown = k % 3 === 1, body = brown ? '#C98A4A' : '#FFFDF4', ln = brown ? '#8A5A2B' : '#CDBE9A';
  return `<ellipse cx="1" cy="1" rx="7" ry="2.5" fill="rgba(0,0,0,.16)"/><path d="M-2 -3v3M2 -3v3" stroke="#F29A2E" stroke-width="1.6" stroke-linecap="round"/><path d="M-6 -9l-5-6 1 8z" fill="${body}" stroke="${ln}" stroke-width="1"/><ellipse cx="0" cy="-7" rx="7" ry="5.5" fill="${body}" stroke="${ln}" stroke-width="1.2"/><circle cx="5" cy="-13" r="3.6" fill="${body}" stroke="${ln}" stroke-width="1.2"/><path d="M3.5 -16.5c0-2 2-2.5 2.5-1 .5-1.5 2.5-1 2 1z" fill="#D9483A"/><path d="M8.3 -13.5l3.5 1-3.5 1.2z" fill="#F29A2E"/><circle cx="6" cy="-13.8" r=".9" fill="#2A2A24"/><path d="M6.5 -10.5c.5 1.5 0 2.5-1 2.6" stroke="#D9483A" stroke-width="1.6" fill="none"/>`;
}

export function duck(): string {
  return '<ellipse cx="0" cy="0" rx="12" ry="3.5" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/><path d="M-9 -4c0-4 4-6 10-5l5 2c2 4-1 7-8 7-5 0-7-2-7-4z" fill="#FFFDF4" stroke="#CDBE9A" stroke-width="1.2"/><path d="M-9 -4l-4-3 2 5z" fill="#FFFDF4" stroke="#CDBE9A" stroke-width="1"/><circle cx="6" cy="-10" r="3.8" fill="#FFFDF4" stroke="#CDBE9A" stroke-width="1.2"/><path d="M9.5 -10l4 1-4 1.5z" fill="#F29A2E"/><circle cx="7" cy="-11" r=".9" fill="#2A2A24"/>';
}

/** ענן. fill = צבע (לבן לענן, ירוק כהה לצל שלו על הקרקע) */
export function cloud(fill = '#fff'): string {
  return `<g fill="${fill}"><ellipse cx="0" cy="0" rx="100" ry="34"/><ellipse cx="-56" cy="-14" rx="56" ry="32"/><ellipse cx="30" cy="-28" rx="64" ry="38"/><ellipse cx="80" cy="-8" rx="44" ry="26"/><ellipse cx="-10" cy="-38" rx="34" ry="22"/></g>`;
}

export type AnimalKind = 'goat' | 'cow' | 'chicken' | 'duck';

/** מצייר חיה לפי הסוג שלה */
export function animalArt(kind: AnimalKind, k: number): string {
  switch (kind) {
    case 'goat': return goat(k);
    case 'cow': return cow(k);
    case 'chicken': return chicken(k);
    case 'duck': return duck();
  }
}
