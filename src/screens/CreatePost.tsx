// src/screens/CreatePost.tsx
import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from "react-native";
import { supabase } from "../lib/supabase";

export default function CreatePost({ user }: { user: any }) {
  const [content, setContent] = useState("");
  const [anonName, setAnonName] = useState("Guest");

  async function createPost() {
    if (!content.trim()) return;
    const authorName = user?.user_metadata?.full_name || user?.email || anonName || "Guest";
    const authorId = user?.id ?? null;
    try {
      await supabase.from("posts").insert({ content, author_name: authorName, author_id: authorId });
      setContent("");
      Alert.alert("Posted", "Your post has been published.");
    } catch (err) {
      console.warn(err);
      Alert.alert("Error", "Could not create post");
    }
  }

  return (
    <View style={styles.wrap}>
      <TextInput value={content} onChangeText={setContent} placeholder="What's happening?" style={styles.input} multiline />
      <TouchableOpacity onPress={createPost} style={styles.btn}><Text style={styles.btnText}>Post</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 12, backgroundColor: "#f6f8fb" },
  input: { backgroundColor: "#fff", borderRadius: 12, padding: 12, minHeight: 120, textAlignVertical: "top", marginBottom: 12 },
  btn: { backgroundColor: "#0b61d8", padding: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
});
