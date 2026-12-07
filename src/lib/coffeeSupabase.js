import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const commentsConfigured = Boolean(url && key);
const client = commentsConfigured ? createClient(url, key, {
  auth: { storageKey: "shinnie-cafe-guest", detectSessionInUrl: false },
  global: {
    fetch: (input, init = {}) => fetch(input, {
      ...init,
      signal: init.signal
        ? AbortSignal.any([init.signal, AbortSignal.timeout(15000)])
        : AbortSignal.timeout(15000),
    }),
  },
}) : null;

export async function readRecommendations(signal) {
  const { data, error } = await client.from("cafe_recommendations")
    .select("id,nickname,cafe,location,comment,created_at")
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .limit(20).abortSignal(signal);
  if (error) throw error;
  return data;
}

export async function postRecommendation(fields, requestId) {
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (!data.session) {
    const guest = await client.auth.signInAnonymously();
    if (guest.error) throw guest.error;
  }
  const result = await client.rpc("post_cafe_recommendation", {
    p_request_id: requestId,
    p_nickname: fields.nickname.trim() || "Coffee friend",
    p_cafe: fields.cafe.trim(),
    p_location: fields.location.trim(),
    p_comment: fields.comment.trim(),
  });
  if (result.error) throw result.error;
  return result.data;
}

export function submissionError(error) {
  if (error.message?.includes("CAFE_WAIT")) return "One coffee tip at a time! Please wait a minute before posting again.";
  if (error.message?.includes("CAFE_DAILY_LIMIT")) return "You've shared five recommendations today. Come back tomorrow for more!";
  if (error.message?.includes("CAFE_INVALID")) return "Please check the cafe name, location and comment, then try again.";
  if (error.code === "anonymous_provider_disabled") return "Posting isn't available yet. Please try again later.";
  return "We couldn't confirm your post. Your text is still here—please try again.";
}

export async function readOwnedRecommendationIds(signal) {
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (!data.session) return [];
  const result = await client.rpc("my_cafe_recommendation_ids").abortSignal(signal);
  if (result.error) throw result.error;
  return result.data;
}
export async function deleteRecommendation(id) {
  const { data, error } = await client.rpc("delete_cafe_recommendation", { p_id: id });
  if (error) throw error;
  if (!data) throw new Error("Recommendation unavailable.");
}
