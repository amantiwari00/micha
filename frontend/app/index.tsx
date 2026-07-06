import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/src/auth/AuthContext";
import { colors, fonts } from "@/src/theme/tokens";

export default function Index() {
  const { status } = useAuth();

  useEffect(() => {
    if (status === "loading") return;
    if (status === "authenticated") router.replace("/home");
    else router.replace("/auth");
  }, [status]);

  return (
    <View style={styles.root} testID="splash-screen">
      <Text style={styles.brand}>MichaCare</Text>
      <ActivityIndicator color={colors.gold} style={{ marginTop: 16 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 36,
    color: colors.goldDark,
    letterSpacing: 2,
  },
});
