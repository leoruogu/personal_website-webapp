import { EXPERIENCE_CATEGORIES, PROJECT_TYPES } from "./constants";
import { supabase } from "./supabase";

export async function fetchProjects(
  type: (typeof PROJECT_TYPES)[keyof typeof PROJECT_TYPES]
) {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("type", type)
    .eq("is_active", true)
    .order("order_index", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchExperiences(
  category?: (typeof EXPERIENCE_CATEGORIES)[keyof typeof EXPERIENCE_CATEGORIES]
) {
  let query = supabase
    .from("experiences")
    .select("*")
    .eq("is_active", true)
    .order("order_index", { ascending: true });

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data ?? [];
}
