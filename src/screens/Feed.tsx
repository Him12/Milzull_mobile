import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { supabase } from "../lib/supabase";
import PostCard from "../components/PostCard";
import StoryBar from "../components/StoryBar";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Audio } from "expo-av";   // ✅ works after expo-av install

export default function Feed({ user }: { user: any }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [openPostModal, setOpenPostModal] = useState(false);
  const [postText, setPostText] = useState("");

  // media state
  const [media, setMedia] = useState<any>(null);
  const [mediaType, setMediaType] = useState<string | null>(null);

  useEffect(() => {
    // initial load
    fetchPosts();

    // subscribe to realtime
    const channel = supabase
      .channel("posts-feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        (payload) => {
          fetchPosts(); // NOT async return
        }
      )
      .subscribe();

    // cleanup MUST be synchronous
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);


  async function fetchPosts() {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    setPosts(data || []);
  }

  // Pick Image
  async function pickImage() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      base64: false,       // 🟢 IMPORTANT
    });


    if (!res.canceled) {
      setMedia(res.assets[0]);
      setMediaType("image");
    }
  }

  // Pick Video
  async function pickVideo() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 1,
      base64: false,
    });


    if (!res.canceled) {
      setMedia(res.assets[0]);
      setMediaType("video");
    }
  }

  // Record Audio for 5 seconds
  async function recordAudio() {
    const perm = await Audio.requestPermissionsAsync();
    if (perm.status !== "granted") return;

    const recording = new Audio.Recording();
    await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    await recording.startAsync();

    setTimeout(async () => {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setMedia({ uri });
      setMediaType("audio");
    }, 5000);
  }

  // Upload media to Supabase Storage
  async function uploadMedia() {
    if (!media) return null;

    // Extract filename
    const uriParts = media.uri.split("/");
    const fileName = uriParts[uriParts.length - 1];

    // Determine content type
    const ext = fileName.split(".").pop();
    let contentType = "image/jpeg";

    if (mediaType === "video") contentType = "video/mp4";
    if (mediaType === "audio") contentType = "audio/m4a";

    const filePath = `uploads/${Date.now()}_${fileName}`;

    // Convert to Blob correctly for Expo
    const response = await fetch(media.uri);
    const blob = await response.blob();

    const { error } = await supabase.storage
      .from("posts-media")
      .upload(filePath, blob, {
        cacheControl: "3600",
        upsert: false,
        contentType,
      });

    if (error) {
      console.log("UPLOAD ERROR:", error);
      return null;
    }

    const { data } = supabase.storage
      .from("posts-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }



  // Create New Post
  async function createPost() {
    if (!postText.trim() && !media) {
      Alert.alert("Empty", "Write something or upload media.");
      return;
    }

    const authorName = user?.user_metadata?.full_name || user?.email || "Guest";
    const authorId = user?.id ?? null;

    let mediaUrl = null;
    if (media) mediaUrl = await uploadMedia();

    await supabase.from("posts").insert({
      content: postText,
      author_name: authorName,
      author_id: authorId,
      media_url: mediaUrl,
      media_type: mediaType,
    });

    // ⭐📌 FIX — FORCE UI TO UPDATE IMMEDIATELY
    await fetchPosts();

    setPostText("");
    setMedia(null);
    setMediaType(null);
    setOpenPostModal(false);
  }


  return (
    <View style={{ flex: 1, backgroundColor: "#f6f8fb", padding: 12 }}>
      <StoryBar />

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} user={user} />}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 30 }}>No posts yet.</Text>
        }
      />

      {/* Floating Create Button */}
      <TouchableOpacity
        style={styles.floatingBtn}
        onPress={() => setOpenPostModal(true)}
      >
        <Ionicons name="flash-outline" size={30} color="white" />
      </TouchableOpacity>

      {/* Create Post Modal */}
      <Modal visible={openPostModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Create Post</Text>

            <TextInput
              placeholder="What's happening?"
              style={styles.input}
              multiline
              value={postText}
              onChangeText={setPostText}
            />

            {/* Media Buttons */}
            <View style={styles.mediaRow}>
              <TouchableOpacity onPress={pickImage}>
                <Ionicons name="image-outline" size={30} color="#444" />
              </TouchableOpacity>

              <TouchableOpacity onPress={pickVideo}>
                <Ionicons name="videocam-outline" size={30} color="#444" />
              </TouchableOpacity>

              <TouchableOpacity onPress={recordAudio}>
                <Ionicons name="mic-outline" size={30} color="#444" />
              </TouchableOpacity>
            </View>

            {/* Preview */}
            {media && mediaType === "image" && (
              <Image
                source={{ uri: media.uri }}
                style={{ width: "100%", height: 150, marginTop: 10 }}
              />
            )}

            {media && (
              <Text style={{ marginTop: 10, fontSize: 12 }}>
                Selected: {mediaType}
              </Text>
            )}

            {/* Post */}
            <TouchableOpacity style={styles.postBtn} onPress={createPost}>
              <Text style={styles.postBtnText}>Post</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setOpenPostModal(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingBtn: {
    position: "absolute",
    bottom: 80,
    right: 20,
    backgroundColor: "#1e88ff",
    padding: 16,
    borderRadius: 50,
    elevation: 7,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalBox: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  input: {
    height: 110,
    backgroundColor: "#f4f4f4",
    borderRadius: 10,
    padding: 10,
    textAlignVertical: "top",
    marginTop: 10,
  },
  mediaRow: {
    flexDirection: "row",
    gap: 20,
    marginTop: 15,
  },
  postBtn: {
    marginTop: 15,
    backgroundColor: "#1e88ff",
    padding: 14,
    borderRadius: 10,
  },
  postBtnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  cancel: { textAlign: "center", marginTop: 15, color: "red" },
});
