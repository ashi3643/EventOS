"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const allowedStatuses = ["enquiry", "planning", "confirmed", "in_progress", "completed", "cancelled"];
const MAX_EVENT_VALUE = 999999999999.99;

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function createEvent(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const status = String(formData.get("status") ?? "enquiry");
  const startDate = String(formData.get("start_date") ?? "").trim();
  const endDate = String(formData.get("end_date") ?? "").trim();
  const venue = String(formData.get("venue") ?? "").trim();
  const guestRaw = String(formData.get("guest_count") ?? "").trim();
  const valueRaw = String(formData.get("estimated_value") ?? "0").trim();

  if (name.length < 2 || name.length > 160 || !allowedStatuses.includes(status)) {
    redirect("/events/new?error=Enter%20a%20valid%20event%20name%20and%20status");
  }
  if (venue.length > 240) {
    redirect("/events/new?error=Venue%20must%20be%20240%20characters%20or%20fewer");
  }

  const estimatedValue = Number(valueRaw || 0);
  const guestCount = guestRaw ? Number(guestRaw) : null;
  if (!Number.isFinite(estimatedValue) || estimatedValue < 0 || estimatedValue > MAX_EVENT_VALUE) {
    redirect("/events/new?error=Estimated%20value%20must%20be%20between%200%20and%20999999999999.99");
  }
  if (guestCount !== null && (!Number.isSafeInteger(guestCount) || guestCount < 0 || guestCount > 2147483647)) {
    redirect("/events/new?error=Enter%20a%20valid%20whole-number%20guest%20count");
  }
  if ((startDate && !isValidDate(startDate)) || (endDate && !isValidDate(endDate))) {
    redirect("/events/new?error=Enter%20valid%20event%20dates");
  }
  if (startDate && endDate && endDate < startDate) {
    redirect("/events/new?error=End%20date%20cannot%20be%20before%20start%20date");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error: membershipError } = await supabase
    .from("memberships")
    .select("organization_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (membershipError) redirect("/events/new?error=" + encodeURIComponent("Could not verify workspace membership. Please try again."));
  if (!membership) redirect("/onboarding");

  const { error } = await supabase.from("events").insert({
    organization_id: membership.organization_id,
    name,
    status,
    start_date: startDate || null,
    end_date: endDate || null,
    venue: venue || null,
    guest_count: guestCount,
    estimated_value: estimatedValue,
    currency: "INR",
  });
  if (error) redirect("/events/new?error=" + encodeURIComponent(error.message));
  redirect("/");
}
