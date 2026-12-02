"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function createOrganization(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const requestedSlug = String(formData.get("slug") ?? "").trim();
  if (name.length < 2 || name.length > 120) {
    redirect("/onboarding?error=Enter%20a%20business%20name%20between%202%20and%20120%20characters");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // The URL field is optional. Fall back to the business name; for non-Latin
  // names that do not transliterate to ASCII, use a stable user-scoped slug.
  const slug = slugify(requestedSlug || name) || `workspace-${user.id.slice(0, 8)}`;
  if (slug.length < 3 || slug.length > 60) {
    redirect("/onboarding?error=Workspace%20URL%20must%20be%20between%203%20and%2060%20characters");
  }

  const { error } = await supabase.rpc("create_organization", { p_name: name, p_slug: slug });
  if (error) {
    const message = error.code === "23505"
      ? "That workspace URL is already taken. Choose another one."
      : error.message;
    redirect("/onboarding?error=" + encodeURIComponent(message));
  }
  redirect("/");
}
