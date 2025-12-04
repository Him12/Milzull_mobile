import React, { useEffect, useState } from "react";
import { View, FlatList, Text } from "react-native";
import { supabase } from "../lib/supabase";
import PostCard from "../components/PostCard";

export default function Personalize({ user }: { user: any }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    loadFavs();
  }, [user]);

  async function loadFavs() {
    const { data } = await supabase
      .from("favorites")
      .select("author_name")
      .eq("user_id", user.id);

    const list = data?.map((x: any) => x.author_name) ?? [];
    setAuthors(list);

    if (list.length) {
      const q = await supabase
        .from("posts")
        .select("*")
        .in("author_name", list)
        .order("created_at", { ascending: false });

      setPosts(q.data || []);
    } else {
      setPosts([]);
    }
  }

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <Text style={{ marginBottom: 10, fontWeight: "600" }}>
        Your Favorite Authors:
      </Text>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} user={user} />}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            No personalized posts yet.
          </Text>
        }
      />
    </View>
  );
}
