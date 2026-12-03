// node travel.test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { plan } = createRequire(import.meta.url)('./travel.js');

const d = (s) => new Date(s + 'T12:00');
const iso = (x) => x.toISOString().slice(0, 10);

// puppy born 1 Jan, chipped + vaccinated at 12 weeks (26 Mar), flies to Germany
let p = plan({ birth: d('2026-01-01'), chip: d('2026-03-26'), vacc: d('2026-03-26'), entry: d('2026-04-20'), species: 'dog', dest: 'DE' });
assert.equal(iso(p.validFrom), '2026-04-16');
assert.equal(iso(p.minAge), '2026-04-16');
assert.equal(iso(p.certFrom), '2026-04-16'); // clipped: not before the vaccine is valid
assert.equal(p.wormFrom, undefined);
assert.deepEqual(p.warnings, []);

// dog to Finland: tapeworm window 1..5 days before entry; too-early entry is flagged
p = plan({ vacc: d('2026-06-01'), entry: d('2026-06-15'), species: 'dog', dest: 'FI' });
assert.equal(iso(p.wormFrom), '2026-06-10');
assert.equal(iso(p.wormTo), '2026-06-14');
assert.ok(p.warnings.includes('tooEarly'));

// vaccinated too young and chipped after the vaccine
p = plan({ birth: d('2026-01-01'), chip: d('2026-03-10'), vacc: d('2026-03-01'), species: 'cat', dest: 'AT' });
assert.deepEqual(p.warnings.sort(), ['chipAfter', 'young']);

console.log('travel.js: all checks passed');
