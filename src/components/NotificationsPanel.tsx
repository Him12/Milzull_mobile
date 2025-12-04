// src/components/NotificationsPanel.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { supabase } from "../lib/supabase";

export default function NotificationsPanel({ user }: { user: any }) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    fetchNotifications();

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => fetchNotifications()
      )
      .subscribe();

    // 🔥 FIX: cleanup must be sync
    return () => {
      supabase.removeChannel(channel); // don't await
    };
  }, [user]);

  async function fetchNotifications() {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    setItems(data || []);
  }

  async function markRead(id: string) {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    fetchNotifications();
  }

  return (
    <View style={{ backgroundColor: "#fff", padding: 12, borderRadius: 12 }}>
      <Text style={{ fontWeight: "700", marginBottom: 8 }}>Notifications</Text>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 8,
              borderBottomWidth: 1,
              borderBottomColor: "#f1f1f1",
            }}
          >
            <Text style={{ fontSize: 13 }}>{item.type}</Text>
            <Text style={{ color: "#666", fontSize: 12 }}>
              {new Date(item.created_at).toLocaleString()}
            </Text>

            {!item.read && (
              <TouchableOpacity onPress={() => markRead(item.id)}>
                <Text style={{ color: "#0b61d8" }}>Mark read</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}
