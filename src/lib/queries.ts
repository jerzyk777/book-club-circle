import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const REC_SELECT =
  "*, profiles!recommendations_user_id_fkey(id, display_name), comments(rating), reading_list(user_id)";

export const recommendationsQuery = queryOptions({
  queryKey: ["recommendations"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("recommendations")
      .select(REC_SELECT)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const recommendationQuery = (id: string) =>
  queryOptions({
    queryKey: ["recommendation", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recommendations")
        .select("*, profiles!recommendations_user_id_fkey(id, display_name), reading_list(user_id)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const commentsQuery = (recId: string) =>
  queryOptions({
    queryKey: ["comments", recId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("*, profiles(id, display_name)")
        .eq("recommendation_id", recId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Brak sesji");
    const { data, error } = await supabase.from("profiles").select("*").eq("id", u.user.id).single();
    if (error) throw error;
    return { ...data, email: u.user.email ?? "" };
  },
});

export const profilesQuery = queryOptions({
  queryKey: ["profiles"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*, recommendations!recommendations_user_id_fkey(id)")
      .order("display_name");
    if (error) throw error;
    return data;
  },
});

export const profileQuery = (id: string) =>
  queryOptions({
    queryKey: ["profile", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const readingListQuery = (userId: string) =>
  queryOptions({
    queryKey: ["reading_list", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reading_list")
        .select("created_at, recommendations!reading_list_recommendation_id_fkey(*, profiles!recommendations_user_id_fkey(id, display_name), comments(rating), reading_list(user_id))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const myInvitesQuery = queryOptions({
  queryKey: ["invites"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("invite_codes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});
