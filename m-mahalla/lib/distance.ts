/** Great-circle distance in metres, not a navigable route. Coordinates are [latitude, longitude]. */
export function haversineMetres(a: readonly [number, number], b: readonly [number, number]): number {
 const rad = Math.PI / 180;
 const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
 const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
 return 2 * 6371000 * Math.asin(Math.sqrt(Math.min(1, h)));
}
