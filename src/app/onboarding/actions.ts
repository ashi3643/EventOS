"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function createOrganization(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? name));
  if (name.length < 2 || name.length > 120 || slug.length < 3 || slug.length > 60) {
    redirect("/onboarding?error=Enter%20a%20valid%20workspace%20name%20and%20URL");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.rpc("create_organization", { p_name: name, p_slug: slug });
  if (error) redirect("/onboarding?error=" + encodeURIComponent(error.message));
  redirect("/");
}
