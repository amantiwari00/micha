import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";

import { FloatingOrbs } from "@/src/components/FloatingOrbs";
import { colors, fonts, radius, spacing } from "@/src/theme/tokens";
import { useAuth } from "@/src/auth/AuthContext";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1728994062543-74a1dc2c9392?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBza2luY2FyZSUyMHRleHR1cmUlMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc4MjA0MzM1NXww&ixlib=rb-4.1.0&q=85";

export default function Home() {
  const { user, logout } = useAuth();

  const onLogout = async () => {
    await logout();
    router.replace("/auth");
  };

  const firstName = (user?.full_name || user?.email || "there").split(" ")[0];

  return (
    <View style={styles.root} testID="home-screen">
      <Image source={HERO_IMAGE} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient
        colors={["rgba(250,248,245,0.2)", "rgba(250,248,245,0.85)", colors.cream]}
        style={StyleSheet.absoluteFill}
      />
      <FloatingOrbs />

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <View style={styles.logoRing}>
            <Text style={styles.logoLetter}>M</Text>
          </View>
          <Pressable style={styles.logoutBtn} onPress={onLogout} testID="logout-button">
            <Feather name="log-out" size={16} color={colors.goldDark} />
            <Text style={styles.logoutText}>Sign out</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.eyebrow}>WELCOME BACK</Text>
          <Text style={styles.hello} testID="welcome-name">
            Hello, {firstName}.
          </Text>
          <Text style={styles.subtitle}>
            Your ritual awaits. Radiant skin starts with a mindful moment — take yours today.
          </Text>

          {user ? (
            <View style={styles.userCard} testID="user-card">
              <View style={styles.avatar}>
                {user.picture ? (
                  <Image source={user.picture} style={StyleSheet.absoluteFill} contentFit="cover" />
                ) : (
                  <Text style={styles.avatarLetter}>
                    {(user.full_name?.[0] || user.email[0]).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{user.full_name || "MichaCare Member"}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {user.provider === "google" ? "GOOGLE" : "MEMBER"}
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  safe: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  logoRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.6)",
  },
  logoLetter: { fontFamily: fonts.display, fontSize: 22, color: colors.goldDark, lineHeight: 28 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  logoutText: { fontFamily: fonts.body, fontSize: 12, color: colors.goldDark, fontWeight: "600" },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  eyebrow: {
    fontFamily: fonts.body,
    color: colors.goldDark,
    letterSpacing: 3,
    fontSize: 11,
    marginBottom: spacing.sm,
  },
  hello: {
    fontFamily: fonts.display,
    fontSize: 44,
    color: colors.onSurface,
    lineHeight: 52,
  },
  subtitle: {
    fontFamily: fonts.body,
    color: colors.onSurfaceSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.md,
    marginBottom: spacing["2xl"],
    maxWidth: 320,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: "rgba(255,255,255,0.75)",
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(212,165,116,0.3)",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarLetter: { fontFamily: fonts.display, color: "#fff", fontSize: 22 },
  userName: { fontFamily: fonts.display, fontSize: 18, color: colors.onSurface },
  userEmail: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurfaceSecondary, marginTop: 2 },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.goldLight,
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.onSurface,
    letterSpacing: 1,
    fontWeight: "700",
  },
});
