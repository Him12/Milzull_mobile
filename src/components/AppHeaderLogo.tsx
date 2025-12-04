import React from "react";
import { Image, View } from "react-native";

export default function AppHeaderLogo() {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Image
        source={require("../../assets/milzul_logo.png")}
        style={{ width: 150, height: 50, resizeMode: "contain" }}
      />
    </View>
  );
}
