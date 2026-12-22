import "server-only";
import type { Db } from "./client";
import type { Registration } from "@/lib/registration-validation";
export function saveRegistration(sql: Db, sessionHash: string, data: Registration) {
  return sql`INSERT INTO mm_pilot_registrations (session_hash, full_name, phone, region, district, mahalla_id)
    VALUES (${sessionHash}, ${data.fullName}, ${data.phone}, ${data.region}, ${data.district}, ${data.mahallaId})
    ON CONFLICT (session_hash) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone,
      region = EXCLUDED.region, district = EXCLUDED.district, mahalla_id = EXCLUDED.mahalla_id, updated_at = now()`;
}
