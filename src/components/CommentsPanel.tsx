// src/components/CommentsPanel.tsx

import React, { useEffect, useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function CommentsPanel({
  postId,
  user,
}: {
  postId: string;
  user: any;
}) {
  const [comments, setComments] = useState<any[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    fetchComments();

    // ❗ Create channel (sync)
    const channel = supabase.channel(`comments:${postId}`);

    // ❗ Listen for DB changes
    channel.on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "comments",
        filter: `post_id=eq.${postId}`,
      },
      () => fetchComments()
    );

    // ❗ Subscribe (ignore promise)
    channel.subscribe();

    // ❗ Cleanup returns ONLY a function
    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId]);

  async function fetchComments() {
    const { data } = await supabase
      .from("comments")
      .select(
        "id, content, created_at, user_id, profiles(display_name)"
      )
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    setComments(
      (data || []).map((r: any) => ({
        id: r.id,
        content: r.content,
        created_at: r.created_at,
        author: r.profiles?.display_name ?? "Anonymous",
      }))
    );
  }

  async function postComment() {
    if (!user) return alert("Login required");
    if (!text.trim()) return;

    await supabase
      .from("comments")
      .insert({ post_id: postId, user_id: user.id, content: text.trim() });

    setText("");
    fetchComments();
  }

  return (
    <View style={{ backgroundColor: "#fff", padding: 12, borderRadius: 12 }}>
      <FlatList
        data={comments}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 8,
              borderBottomWidth: 1,
              borderBottomColor: "#f1f1f1",
            }}
          >
            <Text style={{ fontWeight: "600" }}>{item.author}</Text>
            <Text style={{ color: "#666", fontSize: 12 }}>
              {new Date(item.created_at).toLocaleString()}
            </Text>
            <Text style={{ marginTop: 6 }}>{item.content}</Text>
          </View>
        )}
      />

      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Write a comment..."
        style={{
          borderWidth: 1,
          borderColor: "#eee",
          padding: 8,
          borderRadius: 10,
          marginTop: 8,
        }}
      />

      <TouchableOpacity
        onPress={postComment}
        style={{
          backgroundColor: "#0b61d8",
          padding: 10,
          borderRadius: 10,
          marginTop: 8,
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>Post</Text>
      </TouchableOpacity>
    </View>
  );
}
