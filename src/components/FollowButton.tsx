// src/components/FollowButton.tsx
import React, { useState, useEffect } from "react";
import { TouchableOpacity, Text } from "react-native";
import { supabase } from "../lib/supabase";

export default function FollowButton({ user, targetUserId }: { user: any, targetUserId: string }) {
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from("follows").select("*").eq("follower_id", user.id).eq("following_id", targetUserId).maybeSingle();
      setIsFollowing(!!data);
    })();
  }, [user]);

  async function toggle() {
    if (!user) return alert("Login required");
    if (isFollowing) {
      await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", targetUserId);
      setIsFollowing(false);
    } else {
      await supabase.from("follows").insert({ follower_id: user.id, following_id: targetUserId });
      setIsFollowing(true);
    }
  }

  return <TouchableOpacity onPress={toggle} style={{padding:8, backgroundColor: isFollowing ? '#efefef' : '#0b61d8', borderRadius:8}}><Text style={{color: isFollowing ? '#111' : '#fff'}}>{isFollowing ? 'Following' : 'Follow'}</Text></TouchableOpacity>;
}
