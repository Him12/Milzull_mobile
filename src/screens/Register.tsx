import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Image,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Register({ navigation }: any) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();
  }, []);

  async function handleRegister() {
    if (!name || !email || !password) {
      return alert("Please fill all fields");
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });

    if (error) {
      return alert(error.message);
    }

    if (data.user) {
      await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          full_name: name,
          display_name: name,
          avatar_url: null,
          bio: "",
          website: "",
          instagram: "",
          twitter: "",
          youtube: "",
          linkedin: "",
          location: "",
          homies_count: 0
        },
        { onConflict: "id" }
      );
    }

    alert("Account created! You can log in now.");
    navigation.navigate("Login");
  }



  return (
    <View style={styles.container}>
      <View style={styles.gradientBg} />

      <View style={styles.card}>
        {/* LOGO */}
        <Animated.View style={{ opacity: fadeAnim, alignItems: "center", marginBottom: 22 }}>
          <Image
            source={require("../../assets/milzul_logo.png")}
            style={styles.logo}
          />

          <Text style={styles.sub}>Create your account</Text>
        </Animated.View>

        {/* INPUTS */}
        <TextInput
          placeholder="Full name"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Password"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {/* REGISTER BUTTON */}
        <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister}>
          <Text style={styles.btnText}>Create Account</Text>
        </TouchableOpacity>

        {/* LOGIN LINK */}
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>Already have an account? Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#eef3ff",
  },

  gradientBg: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "#e9f0ff",
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 22,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },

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

  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: "#f4f7fe",
    fontSize: 15,
  },

  primaryBtn: {
    backgroundColor: "#059669",
    padding: 15,
    borderRadius: 14,
    marginTop: 8,
    shadowColor: "#059669",
    shadowOpacity: 0.3,
    shadowRadius: 10,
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
});
