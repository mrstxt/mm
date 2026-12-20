import locations from "../public/data/locations.json" with { type: "json" };

export type LocationMahalla = { id: string; name: string; nameRu: string };
export type LocationDistrict = { id: string; name: string; nameRu: string; mahallas: LocationMahalla[] };
export type LocationRegion = { id: string; name: string; nameRu: string; districts: LocationDistrict[] };
export const LOCATION_REGIONS: LocationRegion[] = locations;

export function findLocation(regionId: string, districtId: string, mahallaId: string) {
  const region = LOCATION_REGIONS.find(r => r.id === regionId);
  const district = region?.districts.find(d => d.id === districtId);
  const mahalla = district?.mahallas.find(m => m.id === mahallaId);
  return region && district && mahalla ? { region, district, mahalla } : null;
}
