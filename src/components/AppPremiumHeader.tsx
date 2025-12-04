import React, { useEffect, useRef } from "react";
import { View, Image, Animated, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function AppPremiumHeader() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation<any>();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingLeft: 0,
        paddingRight: 16,
        paddingTop: 0,        // 🔥 NO TOP GAP
        paddingBottom: 0,     // 🔥 NO BOTTOM GAP
        backgroundColor: "#fff",
        shadowColor: "#000",
        shadowOpacity: 0.10,
        shadowOffset: { width: 0, height: 1 },
        shadowRadius: 3,
        elevation: 3,
        height: 70,           // 🌟 FIXED HEIGHT
      }}
    >
      {/* LOGO — No extra padding */}
      <View style={{ marginLeft: 0, paddingLeft: 0, justifyContent: "center" }}>
        <Image
          source={require("../../assets/milzul_logo.png")}
          style={{
            width: 120,        // 🔥 Big but clean size
            height: 110,        // 🔥 Fits header height
            resizeMode: "contain",
          }}
        />
      </View>

      {/* RIGHT ICONS */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <TouchableOpacity>
          <Ionicons name="search-outline" size={24} color="#444" />
        </TouchableOpacity>

        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={24} color="#444" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Chat")}>
          <Ionicons name="chatbubble-ellipses-outline" size={26} color="#444" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
