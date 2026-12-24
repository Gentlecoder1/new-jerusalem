import { requireSupabaseClient } from "@/lib/supabase";

export type RequestStatus = "new" | "read" | "done";

export interface MinistryRequestInput {
  name: string;
  email: string;
  phone?: string;
  reason: string;
  message?: string;
  source?: "website" | "app";
}

export interface MinistryRequest extends Required<Omit<MinistryRequestInput, "source">> {
  id: string;
  source: "website" | "app";
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface VisitRequestInput {
  name: string;
  email: string;
  guests: number;
}

export interface VisitRequest extends VisitRequestInput {
  id: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export function normalizeGuests(value: unknown): number {
  const guests = Math.trunc(Number(value));
  if (!Number.isFinite(guests)) return 1;
  return Math.min(100, Math.max(1, guests));
}

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

export async function submitMinistryRequest(input: MinistryRequestInput): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.from("ministry_requests").insert({
    name: clean(input.name),
    email: clean(input.email),
    phone: clean(input.phone),
    reason: input.reason,
    message: clean(input.message),
    source: input.source ?? "website",
  });
  if (error) throw new Error(error.message);
}

export async function submitVisitRequest(input: VisitRequestInput): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.from("visit_requests").insert({
    name: clean(input.name),
    email: clean(input.email),
    guests: normalizeGuests(input.guests),
  });
  if (error) throw new Error(error.message);
}

export async function listMinistryRequests(): Promise<MinistryRequest[]> {
  const supabase = await requireSupabaseClient();
  const { data, error } = await supabase
    .from("ministry_requests")
    .select("id,name,email,phone,reason,message,source,status,created_at,updated_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as MinistryRequest[];
}

export async function listVisitRequests(): Promise<VisitRequest[]> {
  const supabase = await requireSupabaseClient();
  const { data, error } = await supabase
    .from("visit_requests")
    .select("id,name,email,guests,status,created_at,updated_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as VisitRequest[];
}

export async function updateMinistryRequestStatus(id: string, status: RequestStatus): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.from("ministry_requests").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function updateVisitRequestStatus(id: string, status: RequestStatus): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.from("visit_requests").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteMinistryRequest(id: string): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.from("ministry_requests").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteVisitRequest(id: string): Promise<void> {
  const supabase = await requireSupabaseClient();
  const { error } = await supabase.from("visit_requests").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
