// src/screens/MyPosts.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { supabase } from "../lib/supabase";
import PostCard from "../components/PostCard";

export default function MyPosts({ route }: any) {
    const user = route.params.user;
    const [posts, setPosts] = useState<any[]>([]);

    useEffect(() => {
        loadPosts();

        // 👇 Subscribe to changes for THIS user's posts
        const channel = supabase
            .channel("my-posts-realtime")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "posts",
                    filter: `author_id=eq.${user.id}`,   // ⭐ only listen to your posts
                },
                () => loadPosts()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);


    async function loadPosts() {
        const { data } = await supabase
            .from("posts")
            .select("*")
            .eq("author_id", user.id)
            .order("created_at", { ascending: false });

        setPosts(data || []);
    }

    async function deletePost(id: string) {
        await supabase.from("posts").delete().eq("id", id);
        loadPosts();
    }

    return (
        <View style={styles.wrap}>
            <Text style={styles.title}>My Posts</Text>

            <FlatList
                data={posts}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.postBox}>
                        <PostCard post={item} user={user} />

                        <TouchableOpacity
                            style={styles.delBtn}
                            onPress={() => deletePost(item.id)}
                        >
                            <Text style={styles.delText}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                )}
                ListEmptyComponent={
                    <Text style={{ textAlign: "center", marginTop: 20 }}>
                        You haven't posted anything yet.
                    </Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { flex: 1, padding: 12, backgroundColor: "#f6f8fb" },
    title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
    postBox: { marginBottom: 14 },
    delBtn: {
        padding: 10,
        backgroundColor: "#fee2e2",
        borderRadius: 10,
        marginTop: 8,
    },
    delText: { color: "#b91c1c", textAlign: "center", fontWeight: "700" },
});
