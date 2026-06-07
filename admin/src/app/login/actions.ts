"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { redirect } from "next/navigation";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function loginAction(
  _prevState: { error: string | null },
  formData: FormData
) {
  const type = formData.get("type") as string;
  const isSignUp = type === "signup";

  const schema = isSignUp ? signupSchema : loginSchema;

  const result = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const supabase = createClient();

  if (isSignUp) {
    const { data, error } = await supabase.auth.signUp({
      email: result.data.email,
      password: result.data.password,
    });

    if (error) {
      return { error: error.message };
    }

    // After signup, we need to wait for confirmation email if enabled,
    // or set the admin role if auto-confirmed.
    if (data.user && !data.user.email_confirmed_at) {
      // Email confirmation required
      return {
        error:
          "Account created! Please check your email to confirm your account before signing in.",
      };
    }

    if (data.user) {
      // Auto-confirmed — upsert admin role in profiles
      const serviceClient = createServiceRoleClient();
      await serviceClient.from("profiles").upsert({
        id: data.user.id,
        role: "admin",
        updated_at: new Date().toISOString(),
      });
    }
  } else {
    // Sign in flow
    const { data, error } = await supabase.auth.signInWithPassword({
      email: result.data.email,
      password: result.data.password,
    });

    if (error) {
      if (error.message.includes("Email not confirmed")) {
        return {
          error:
            "Please confirm your email address before signing in. Check your inbox.",
        };
      }
      return { error: error.message };
    }

    if (data.user) {
      // Ensure the profile exists with admin role using service client
      const serviceClient = createServiceRoleClient();
      const { data: profile } = await serviceClient
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (!profile) {
        // Profile doesn't exist — create it with admin role
        await serviceClient.from("profiles").insert({
          id: data.user.id,
          role: "admin",
          updated_at: new Date().toISOString(),
        });
      } else if (profile.role !== "admin") {
        // User exists but is not admin
        return {
          error:
            "Access denied. This portal is restricted to administrators only.",
        };
      }
    }
  }

  redirect("/");
}
