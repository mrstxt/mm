import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haversineMetres } from '../lib/distance.ts';
const read = name => JSON.parse(readFileSync(new URL(`../public/data/${name}`, import.meta.url)));
test('Haversine is zero for identical points and approximately 111.2 km per degree on equator', () => {
 assert.equal(haversineMetres([0, 0], [0, 0]), 0);
 assert.ok(Math.abs(haversineMetres([0, 0], [0, 1]) - 111195) < 10);
 assert.ok(Math.abs(haversineMetres([41, 69], [42, 70]) - haversineMetres([42, 70], [41, 69])) < 1e-6);
});
test('GeoJSON is internally consistent and honestly labelled', () => {
 const { type, features } = read('points.geojson'); assert.equal(type, 'FeatureCollection'); assert.ok(features.length >= 6);
 const ids=new Set(); const categories=new Set();
 for(const f of features){const p=f.properties; assert.equal(f.type,'Feature'); assert.equal(f.geometry.type,'Point'); assert.deepEqual(f.geometry.coordinates,[p.lng,p.lat]); assert.ok(!ids.has(p.id)); ids.add(p.id); categories.add(p.category); assert.equal(typeof p.has_ramp,'boolean'); assert.equal(p.verified,false); assert.equal(p.source,'Pilot field demo'); for(const k of ['name_uz','name_ru','working_hours','address']) assert.ok(p[k]);}
 assert.deepEqual([...categories].sort(),['charity','clinic','eco','kindergarten','pharmacy']);
});
test('service and request references exist; detour is derived from times',()=>{
 const mahallas=new Set(read('mahallas.json').map(x=>x.id)); const points=new Set(read('points.geojson').features.map(x=>x.properties.id));
 for(const s of read('services.json')){assert.ok(mahallas.has(s.mahalla_id)); assert.equal(s.is_demo,true); assert.equal(typeof s.distance_m,'number');}
 const requests=read('requests.json'); for(const r of requests) assert.ok(points.has(r.point_id));
 const clothes=requests.find(r=>r.help_kind==='clothes'); assert.equal(clothes.viaMin-clothes.baseMin,3);
});

test('service labels use consistent prices, locations and honest status', async () => {
 const { servicePrice, serviceMahalla, serviceBadge } = await import('../lib/service-display.ts');
 const [item] = read('services.json'); const mahallas = read('mahallas.json');
 assert.equal(servicePrice(item.min_price_uzs, 'uz'), '50 000 so‘mdan');
 assert.equal(serviceMahalla(item, mahallas, 'uz'), 'Yangi shahar');
 assert.equal(serviceBadge(item, 'uz'), 'Demo');
 assert.equal(serviceBadge({...item, is_demo: false, is_verified: false}, 'uz'), 'Tasdiqlanmagan');
});

test('profile registration validates consent, phone and pilot location', async () => {
  const { validateRegistration } = await import('../lib/registration-validation.ts');
  const good = { fullName: 'Test User', phone: '+998 90 123 45 67', region: '1703', district: '1703202', mahallaId: '306001', consent: true };
  assert.equal(validateRegistration(good)?.phone, '+998901234567');
  assert.equal(validateRegistration({ ...good, consent: false }), null);
  assert.equal(validateRegistration({ ...good, phone: '123' }), null);
  assert.equal(validateRegistration({ ...good, mahallaId: 'other' }), null);
  assert.equal(validateRegistration({ ...good, fullName: ' ' }), null);
});

test('location catalogue has consistent unique hierarchy and validates exact membership', async () => {
  const locations = read('locations.json');
  assert.equal(locations.length, 14);
  const districts = locations.flatMap(r => r.districts);
  const mahallas = districts.flatMap(d => d.mahallas);
  assert.equal(districts.length, 205);
  assert.equal(mahallas.length, 9471);
  assert.equal(new Set(mahallas.map(m => m.id)).size, mahallas.length);
  const { validateRegistration } = await import('../lib/registration-validation.ts');
  const first = locations[0], district = first.districts[0], other = first.districts[1];
  const details = { fullName: 'Test User', phone: '+998901234567', region: first.id, district: district.id, mahallaId: district.mahallas[0].id, consent: true };
  assert.ok(validateRegistration(details));
  assert.equal(validateRegistration({ ...details, district: other.id }), null);
});

test('chat media rejects unsupported, malformed or oversized payloads', async () => {
  const { validateMedia, MEDIA_LIMIT } = await import('../lib/media-validation.ts');
  const image = Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0x00]).toString('base64');
  assert.equal(validateMedia(image, 'image/png')?.kind, 'image');
  assert.equal(validateMedia(image, 'image/svg+xml'), null);
  assert.equal(validateMedia(image, 'audio/ogg'), null);
  assert.equal(validateMedia('not base64!', 'image/png'), null);
  assert.equal(validateMedia(Buffer.alloc(MEDIA_LIMIT + 1).toString('base64'), 'image/png'), null);
});

test('push subscription validation rejects non-gateway and malformed endpoints', async () => {
  const { isSafePushEndpoint, isPushKey } = await import('../lib/push-validation.ts');
  assert.equal(isSafePushEndpoint('https://fcm.googleapis.com/fcm/send/example'), true);
  assert.equal(isSafePushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/example'), true);
  for (const url of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.evil.example/x', 'https://user@fcm.googleapis.com/x', 'https://127.0.0.1/x', 'https://fcm.googleapis.com:8443/x', 'https://fcm.googleapis.com/x#fragment']) assert.equal(isSafePushEndpoint(url), false);
  assert.equal(isPushKey('abcdefghijklmnop'), true);
  assert.equal(isPushKey('bad key'), false);
});
