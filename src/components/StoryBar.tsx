import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

export default function StoryBar() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const sample = [
    { name: "You", img: "https://i.pravatar.cc/100?u=me", isMe: true },
    { name: "Himanshu", img: "https://i.pravatar.cc/100?u=1" },
    { name: "Kumar", img: "https://i.pravatar.cc/100?u=2" },
    { name: "Milzull", img: "https://i.pravatar.cc/100?u=3" },
    { name: "User", img: "https://i.pravatar.cc/100?u=4" },
  ];

  async function pickStory() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!res.canceled) {
      console.log("Story uploaded:", res.assets[0].uri);
      setShowUploadModal(false);

      // send to supabase if needed
    }
  }

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.wrap}>
        {sample.map((s, i) => (
          <TouchableOpacity
            key={i}
            style={styles.item}
            onPress={() => {
              if (s.isMe) setShowUploadModal(true);
              else alert("Open story viewer for " + s.name);
            }}
          >
            <Image source={{ uri: s.img }} style={styles.img} />

            {s.isMe && (
              <Ionicons
                name="add-circle"
                size={22}
                color="#1e88ff"
                style={styles.addIcon}
              />
            )}

            <Text style={styles.name}>{s.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Upload Story Modal */}
      <Modal visible={showUploadModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Upload Story</Text>

            <TouchableOpacity style={styles.uploadBtn} onPress={pickStory}>
              <Text style={{ color: "white", fontWeight: "bold" }}>Choose Image</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowUploadModal(false)}>
              <Text style={{ marginTop: 12, color: "red", textAlign: "center" }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 10, paddingLeft: 12 },
  item: { alignItems: "center", marginRight: 14, position: "relative" },
  img: {
    width: 64,
    height: 64,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#0b61d8",
  },
  addIcon: {
    position: "absolute",
    bottom: 14,
    right: 2,
    backgroundColor: "white",
    borderRadius: 20,
  },
  name: { fontSize: 12, marginTop: 6 },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "70%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  uploadBtn: {
    backgroundColor: "#1e88ff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
});
