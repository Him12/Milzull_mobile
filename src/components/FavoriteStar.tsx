import React, { useEffect, useState } from "react";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

export default function FavoriteStar({ authorName, post, user }: any) {
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    checkFavorite();
  }, []);

  async function checkFavorite() {
    if (!user) return;

    const { data } = await supabase
      .from("favorites")
      .select("*")
      .eq("user_id", user.id)
      .eq("author_name", authorName)
      .maybeSingle();

    setIsFav(!!data);
  }

  async function toggleFavorite() {
    if (!user) return alert("Login required");

    // ❌ Prevent personalizing your own post
    if (post?.author_id === user.id || authorName === user.email) {
      alert("You can't personalize your own post.");
      return;
    }

    if (!isFav) {
      await supabase.from("favorites").insert({
        user_id: user.id,
        author_name: authorName,
      });
      setIsFav(true);
    } else {
      await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("author_name", authorName);

      setIsFav(false);
    }
  }

  return (
    <TouchableOpacity onPress={toggleFavorite}>
      <Ionicons
        name={isFav ? "star" : "star-outline"}
        size={24}
        color={isFav ? "gold" : "gray"}
      />
    </TouchableOpacity>
  );
}
