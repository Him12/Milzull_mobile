import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "../lib/supabase";

export default function EditProfile({ route, navigation }: any) {
  const user = route.params.user;

  const [profile, setProfile] = useState<any>({});
  const [loading, setLoading] = useState(true);

  async function loadProfile() {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    setProfile(data || {});
    setLoading(false);
  }

  useEffect(() => {
    loadProfile();
  }, []);

  // ⭐ Upload avatar with unique file name and cache fix
  async function pickAvatar() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (res.canceled) return;

    const file = res.assets[0];
    const fileExt = file.uri.split(".").pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const blob = await (await fetch(file.uri)).blob();

    // IMPORTANT: correct bucket name is "avatars"
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, blob);

    if (uploadError) {
      Alert.alert("Upload Error", uploadError.message);
      return;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

    // Cache busting (force reload)
    const freshUrl = `${data.publicUrl}?v=${Date.now()}`;

    setProfile({ ...profile, avatar_url: freshUrl });
  }

  // ⭐ Save profile to Supabase
  async function saveProfile() {
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        bio: profile.bio,
        website: profile.website,
        location: profile.location,
        avatar_url: profile.avatar_url,
      })
      .eq("id", user.id);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    Alert.alert("Saved", "Profile updated successfully");
    navigation.goBack();
  }

  if (loading) return <Text>Loading...</Text>;

  return (
    <ScrollView style={styles.wrap}>
      {/* Avatar Picker */}
      <TouchableOpacity style={styles.avatarWrap} onPress={pickAvatar}>
        <Image
          source={
            profile.avatar_url
              ? { uri: profile.avatar_url }
              : require("../../assets/default-avatar.jpg")
          }
          style={styles.avatar}
        />
        <Text style={styles.changePic}>Change Photo</Text>
      </TouchableOpacity>

      {/* Name */}
      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        value={profile.full_name || ""}
        onChangeText={(v) => setProfile({ ...profile, full_name: v })}
      />

      {/* Bio */}
      <Text style={styles.label}>Bio</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        multiline
        value={profile.bio || ""}
        onChangeText={(v) => setProfile({ ...profile, bio: v })}
      />

      {/* Website */}
      <Text style={styles.label}>Website</Text>
      <TextInput
        style={styles.input}
        value={profile.website || ""}
        onChangeText={(v) => setProfile({ ...profile, website: v })}
      />

      {/* Location */}
      <Text style={styles.label}>Location</Text>
      <TextInput
        style={styles.input}
        value={profile.location || ""}
        onChangeText={(v) => setProfile({ ...profile, location: v })}
      />

      {/* Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
        <Text style={styles.saveText}>Save</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, backgroundColor: "#f6f8fb" },
  avatarWrap: { alignItems: "center", marginBottom: 20 },
  avatar: { width: 110, height: 110, borderRadius: 55 },
  changePic: { marginTop: 6, color: "#2563eb" },

  label: { marginTop: 10, fontWeight: "700" },
  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },

  saveBtn: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
  },
  saveText: { color: "#fff", textAlign: "center", fontWeight: "700" },
});
