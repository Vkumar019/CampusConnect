import { supabase } from "@/integrations/supabase/client";

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export const signUp = async ({ email, password, fullName }: SignUpData) => {
  const redirectUrl = `${window.location.origin}/`;
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl,
      data: {
        full_name: fullName,
      },
    },
  });
  // If user object is returned immediately (depending on auth settings), ensure a profiles row exists
  try {
    const userId = (data as any)?.user?.id;
    if (userId) {
      // create or upsert profile row
      const { error: profileError } = await supabase.from("profiles").upsert({
        user_id: userId,
        email,
        full_name: fullName,
      });

      if (profileError) {
        console.error("Failed to create profile row:", profileError);
      }
    }
  } catch (err) {
    console.error("signUp post-processing error:", err);
  }

  return { data, error };
};

export const signIn = async ({ email, password }: SignInData) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  return { user, error };
};

export const getSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  return { session, error };
};
