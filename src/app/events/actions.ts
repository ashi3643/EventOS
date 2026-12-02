"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createEvent(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const status = String(formData.get("status") ?? "enquiry");
  const startDate = String(formData.get("start_date") ?? "").trim();
  const endDate = String(formData.get("end_date") ?? "").trim();
  const venue = String(formData.get("venue") ?? "").trim();
  const guestRaw = String(formData.get("guest_count") ?? "").trim();
  const valueRaw = String(formData.get("estimated_value") ?? "0").trim();
  const allowedStatuses = ["enquiry", "planning", "confirmed", "in_progress", "completed", "cancelled"];

  if (name.length < 2 || name.length > 160 || !allowedStatuses.includes(status)) {
    redirect("/events/new?error=Enter%20a%20valid%20event%20name%20and%20status");
  }
  const estimatedValue = Number(valueRaw || 0);
  const guestCount = guestRaw ? Number(guestRaw) : null;
  if (!Number.isFinite(estimatedValue) || estimatedValue < 0 || (guestCount !== null && (!Number.isInteger(guestCount) || guestCount < 0))) {
    redirect("/events/new?error=Enter%20valid%20numeric%20values");
  }
  if (startDate && endDate && endDate < startDate) {
    redirect("/events/new?error=End%20date%20cannot%20be%20before%20start%20date");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("memberships").select("organization_id").eq("user_id", user.id).limit(1).maybeSingle();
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
