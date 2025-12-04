import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { supabase } from "../lib/supabase";

export default function Profile({ route, navigation }: any) {
  const user = route.params?.user; // 👈 FIX

  const [profile, setProfile] = useState<any>({});
  const [homiesCount, setHomiesCount] = useState(0);

  useEffect(() => {
    loadProfile();
    loadHomies();
  }, []);

  async function loadProfile() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!error) setProfile(data);
  }

  async function loadHomies() {
    // Homies = number of people who personalized your posts
    const { data } = await supabase
      .from("favorites")
      .select("id")
      .eq("author_name", user.email);

    setHomiesCount(data?.length || 0);
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <View style={styles.wrap}>
      {/* PROFILE CARD */}
      <View style={styles.card}>
        <Image
          source={
            profile.avatar_url
              ? { uri: profile.avatar_url }
              : require("../../assets/default-avatar.jpg")
          }
          style={styles.avatar}
        />

        {/* Full name or email */}
        <Text style={styles.name}>
          {profile.full_name || profile.display_name || user.email}
        </Text>

        {/* Bio */}
        {profile.bio ? (
          <Text style={styles.bio}>{profile.bio}</Text>
        ) : null}

        {/* Website */}
        {profile.website ? (
          <Text style={styles.link}>{profile.website}</Text>
        ) : null}

        {/* Location */}
        {profile.location ? (
          <Text style={styles.location}>{profile.location}</Text>
        ) : null}

        {/* EDIT PROFILE */}
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => navigation.navigate("EditProfile", { user })}
        >
          <Text style={styles.editText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* HOMIES */}
      <View style={styles.card}>
        <Text style={styles.bold}>Homies</Text>
        <Text style={styles.homiesCount}>{homiesCount}</Text>
        <Text style={{ color: "#6b7280" }}>
          People who personalized your posts
        </Text>
      </View>

      {/* MY POSTS */}
      <TouchableOpacity
        style={[styles.card, styles.myPostsBtn]}
        onPress={() => navigation.navigate("MyPosts", { user })}
      >
        <Text style={styles.myPostsText}>My Posts</Text>
      </TouchableOpacity>

      {/* LOGOUT */}
      <TouchableOpacity style={[styles.card, styles.btn]} onPress={signOut}>
        <Text style={styles.logout}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 12, backgroundColor: "#f6f8fb" },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },

  avatar: { width: 100, height: 100, borderRadius: 50, alignSelf: "center" },

  name: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 8,
  },

  bio: { textAlign: "center", color: "#374151", marginTop: 6 },
  link: { textAlign: "center", color: "#2563eb", marginTop: 4 },
  location: { textAlign: "center", color: "#6b7280", marginTop: 4 },

  editBtn: {
    marginTop: 12,
    backgroundColor: "#2563eb",
    padding: 10,
    borderRadius: 10,
  },

  editText: { color: "#fff", textAlign: "center", fontWeight: "700" },

  bold: { fontWeight: "700", fontSize: 16 },
  homiesCount: { fontSize: 26, fontWeight: "800", color: "#1e40af" },

  myPostsBtn: { alignItems: "center", paddingVertical: 10 },
  myPostsText: { fontSize: 16, fontWeight: "700", color: "#1e3a8a" },

  btn: { alignItems: "center" },
  logout: { color: "#dc2626", fontWeight: "700", textAlign: "center" },
});
