import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Image,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Login({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  // Logo Fade-In Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();
  }, []);

  async function handleLogin() {
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErr("Invalid email or password");
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* BACKGROUND GRADIENT OVERRIDE */}
      <View style={styles.gradientBg} />

      {/* CARD */}
      <View style={styles.card}>
        <Animated.View style={{ opacity: fadeAnim, alignItems: "center", marginBottom: 50 }}>
          <Image
            source={require("../../assets/milzul_logo.png")}
            style={styles.logo}
          />
         
          <Text style={styles.sub}>Connect • Share • Discover</Text>
        </Animated.View>

        {err ? <Text style={styles.error}>{err}</Text> : null}

        {/* INPUTS */}
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          style={styles.input}
          secureTextEntry
        />

        {/* LOGIN BUTTON */}
        <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.link}>Create account</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#eef3ff",
  },

  /* PREMIUM SOFT GRADIENT BG */
  gradientBg: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "#e9f0ff",
  },

  /* BEAUTIFUL GLASS CARD */
  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 22,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    backdropFilter: "blur(20px)", // works automatically on web
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },

  /* PREMIUM LOGO */
  logo: {
    width: 900,
    height: 200,
    resizeMode: "contain",
    marginBottom: 8,
  },

  appName: {
    fontSize: 48,
    fontWeight: "800",
    color: "#0b3d91",
  },

  sub: {
    marginTop: 4,
    color: "#6b7280",
    fontSize: 13,
  },

  /* INPUTS */
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: "#f4f7fe",
    fontSize: 15,
  },

  /* CTA BUTTON */
  primaryBtn: {
    backgroundColor: "#0b61d8",
    padding: 15,
    borderRadius: 14,
    marginTop: 8,
    shadowColor: "#0b61d8",
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },

  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },

  link: {
    textAlign: "center",
    color: "#0b61d8",
    marginTop: 14,
    fontSize: 14,
  },

  error: {
    color: "red",
    marginBottom: 8,
    textAlign: "center",
  },
});
