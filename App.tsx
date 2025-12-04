// App.tsx
import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { supabase } from "./src/lib/supabase";
import AuthStack from "./src/navigation/AuthStack";
import MainStack from "./src/navigation/MainStack";
import { ActivityIndicator, View } from "react-native";
import "./src/polyfills";

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const sessionUser = data?.session?.user ?? null;
      setUser(sessionUser);

      if (sessionUser) {
        await ensureProfileExists(sessionUser); // 👈 AUTO CREATE PROFILE
      }

      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const sessionUser = session?.user ?? null;
        setUser(sessionUser);

        if (sessionUser) {
          await ensureProfileExists(sessionUser); // 👈 AUTO CREATE PROFILE
        }
      }
    );

    return () => sub?.subscription.unsubscribe();
  }, []);

  // 🔥 FUNCTION: Create profile ONLY if missing
  async function ensureProfileExists(user: any) {
    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single();

    if (!data) {
      console.log("➡️ Creating profile row...");

      await supabase.from("profiles").insert({
        id: user.id,
        full_name: user.user_metadata.full_name || "",
        display_name: user.user_metadata.full_name || "",
        avatar_url: null,
        bio: "",
        instagram: "",
        twitter: "",
        youtube: "",
        linkedin: "",
        website: "",
        location: "",
        homies_count: 0,
      });
    }
  }

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );

  return (
    <NavigationContainer>
      {user ? <MainStack user={user} /> : <AuthStack />}
    </NavigationContainer>
  );
}
