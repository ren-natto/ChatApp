import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { auth, onAuthStateChanged } from "../firebase";

export default function SplashScreen() {
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      console.log("Auth check:", user ? "Logged in" : "Not logged in");
    });

    return unsub;
  }, []);

  return (
    <View>
      <Text>Loading...</Text>
    </View>
  );
}



