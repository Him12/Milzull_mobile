import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Video } from "expo-av";
import { supabase } from "../lib/supabase";
import FavoriteStar from "./FavoriteStar";
import AudioPlayer from "./AudioPlayer";

export default function PostCard({ post, user }: { post: any; user: any }) {
  const [likeCount, setLikeCount] = useState(post.like_count ?? 0);
  const [repostCount, setRepostCount] = useState(post.repost_count ?? 0);

  useEffect(() => {
    setLikeCount(post.like_count ?? 0);
    setRepostCount(post.repost_count ?? 0);
  }, [post]);

  async function toggleLike() {
    if (!user) return alert("Login required");

    try {
      const { error } = await supabase.from("likes").insert({
        post_id: post.id,
        user_id: user.id,
      });

      if (error && error.code === "23505") {
        await supabase.from("likes").delete().match({
          post_id: post.id,
          user_id: user.id,
        });

        await supabase.rpc("decrement_post_like_count", { p_post_id: post.id });
      } else {
        await supabase.rpc("increment_post_like_count", { p_post_id: post.id });
      }
    } catch (e) {
      console.warn(e);
    } finally {
      const { data } = await supabase
        .from("posts")
        .select("like_count,repost_count")
        .eq("id", post.id)
        .maybeSingle();

      if (data) {
        setLikeCount(data.like_count ?? likeCount);
        setRepostCount(data.repost_count ?? repostCount);
      }
    }
  }

  async function doRepost() {
    if (!user) return alert("Login required");
    try {
      const { error } = await supabase.from("reposts").insert({
        post_id: post.id,
        user_id: user.id,
      });

      if (!error) {
        await supabase.rpc("increment_post_repost_count", {
          p_post_id: post.id,
        });
      }
    } catch (e) {
      console.warn(e);
    }
  }

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.author}>{post.author_name}</Text>
          <Text style={styles.time}>
            {new Date(post.created_at).toLocaleString()}
          </Text>
        </View>
        <FavoriteStar authorName={post.author_name} user={user} />
      </View>

      {/* Text */}
      {post.content ? (
        <Text style={styles.content}>{post.content}</Text>
      ) : null}

      {/* IMAGE */}
      {post.media_type === "image" && post.media_url && (
        <Image
          source={{ uri: post.media_url }}
          style={{
            width: "100%",
            height: 230,
            borderRadius: 12,
            marginTop: 10,
          }}
        />
      )}

      {/* VIDEO */}
      {post.media_type === "video" && post.media_url && (
        <Video
          source={{ uri: post.media_url }}
          style={{ width: "100%", height: 260, borderRadius: 12 }}
          useNativeControls
        />
      )}

      {/* AUDIO */}
      {post.media_type === "audio" && post.media_url && (
        <AudioPlayer uri={post.media_url} />
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={toggleLike}>
          <Text>Like ({likeCount})</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={doRepost}>
          <Text>Repost ({repostCount})</Text>
        </TouchableOpacity>

        <Text>Comments ({post.comment_count ?? 0})</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  author: { fontWeight: "700" },
  time: { color: "#777", fontSize: 12 },
  content: { marginVertical: 12, fontSize: 15 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
});
