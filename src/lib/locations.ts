import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";

/**
 * Administrative divisions of Bangladesh.
 * Source: https://github.com/nuhil/bangladesh-geocode (as required by the brief)
 */

export interface District {
  id: string;
  name: string;
}

export interface Upazila {
  id: string;
  districtId: string;
  name: string;
}

export const districts: District[] = districtsJson as District[];
export const upazilas: Upazila[] = upazilasJson as Upazila[];

const upazilaIndex = new Map<string, Upazila[]>();
for (const upazila of upazilas) {
  const bucket = upazilaIndex.get(upazila.districtId);
  if (bucket) bucket.push(upazila);
  else upazilaIndex.set(upazila.districtId, [upazila]);
}

/** Sorted district names – ready for a `<select>` options list. */
export const districtNames: string[] = districts
  .map((district) => district.name)
  .sort((a, b) => a.localeCompare(b));

/** Upazila names belonging to a district, sorted alphabetically. */
export function upazilaNamesFor(districtName: string): string[] {
  if (!districtName) return [];
  const district = districts.find((d) => d.name === districtName);
  if (!district) return [];
  const rows = upazilaIndex.get(district.id) ?? [];
  return rows
    .map((row) => row.name)
    .sort((a, b) => a.localeCompare(b));
}

export default districts;
