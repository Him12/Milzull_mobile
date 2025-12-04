import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AppTabs from "./AppTabs";
import EditProfile from "../screens/EditProfile";




const Stack = createNativeStackNavigator();

export default function MainStack({ user }: any) {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs">
                {() => <AppTabs user={user} />}
            </Stack.Screen>

            <Stack.Screen name="EditProfile" component={EditProfile} />

        </Stack.Navigator>
    );
}
