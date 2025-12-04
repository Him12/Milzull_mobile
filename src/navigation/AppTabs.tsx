import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Feed from "../screens/Feed";
import CreatePost from "../screens/CreatePost";
import Personalize from "../screens/Personalize";
import Profile from "../screens/Profile";
import AppPremiumHeader from "../components/AppPremiumHeader";
import { Ionicons } from "@expo/vector-icons";
import MyPosts from "../screens/MyPosts";

const Tab = createBottomTabNavigator();

export default function AppTabs({ user }: any) {
  return (
    <Tab.Navigator
      screenOptions={{
        header: () => <AppPremiumHeader />,  // ⭐ premium header
        tabBarStyle: { height: 70, paddingBottom: 10 },
      }}
    >
      <Tab.Screen
        name="Feed"
        children={() => <Feed user={user} />}
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />

      

      <Tab.Screen
        name="Personalize"
        children={() => <Personalize user={user} />}
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="star" size={24} color={color} />,
        }}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        initialParams={{ user }}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="person" size={24} color={color} />
          ),
        }}
      />

      <Tab.Screen
  name="MyPosts"
  component={MyPosts}
  initialParams={{ user }}
  options={{
    tabBarButton: () => null,   // ❌ hide from footer
    headerShown: false,
  }}
/>


    </Tab.Navigator>
  );
}
