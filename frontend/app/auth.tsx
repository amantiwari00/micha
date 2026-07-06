import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { router } from "expo-router";

import { FloatingOrbs } from "@/src/components/FloatingOrbs";
import { colors, fonts, radius, spacing } from "@/src/theme/tokens";
import { useAuth } from "@/src/auth/AuthContext";

type Tab = "login" | "signup";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordStrength(pw: string): 0 | 1 | 2 | 3 {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10 && /[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (pw.length >= 12 && /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 3) as 0 | 1 | 2 | 3;
}

export default function AuthScreen() {
  const { login, signup, loginWithGoogleSession } = useAuth();
  const [tab, setTab] = useState<Tab>("login");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Login
  const [lEmail, setLEmail] = useState("");
  const [lPassword, setLPassword] = useState("");
  const [lShowPw, setLShowPw] = useState(false);
  const [lRemember, setLRemember] = useState(true);
  const [lErrors, setLErrors] = useState<{ email?: string; password?: string }>({});

  // Signup
  const [sName, setSName] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sConfirm, setSConfirm] = useState("");
  const [sShowPw, setSShowPw] = useState(false);
  const [sTerms, setSTerms] = useState(false);
  const [sErrors, setSErrors] = useState<{
    name?: string; email?: string; phone?: string; password?: string; confirm?: string; terms?: string;
  }>({});

  const strength = useMemo(() => passwordStrength(sPassword), [sPassword]);

  // Fade animation for tab switch
  const fade = useSharedValue(1);
  useEffect(() => {
    fade.value = 0;
    fade.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, [tab, fade]);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  // Shimmer sweep animation on CTA
  const shimmer = useSharedValue(0);
  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1, false);
  }, [shimmer]);
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -160 + 400 * shimmer.value }],
    opacity: 0.35,
  }));

  const validateLogin = () => {
    const e: typeof lErrors = {};
    if (!lEmail.trim()) e.email = "Email is required";
    else if (!emailRegex.test(lEmail.trim())) e.email = "Enter a valid email";
    if (!lPassword) e.password = "Password is required";
    setLErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateSignup = () => {
    const e: typeof sErrors = {};
    if (!sName.trim()) e.name = "Full name is required";
    if (!sEmail.trim()) e.email = "Email is required";
    else if (!emailRegex.test(sEmail.trim())) e.email = "Enter a valid email";
    if (sPhone && sPhone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone";
    if (!sPassword) e.password = "Password is required";
    else if (sPassword.length < 6) e.password = "At least 6 characters";
    if (sConfirm !== sPassword) e.confirm = "Passwords do not match";
    if (!sTerms) e.terms = "Please accept the terms to continue";
    setSErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    setFormError(null);
    if (!validateLogin()) return;
    setSubmitting(true);
    try {
      await login(lEmail.trim().toLowerCase(), lPassword);
      router.replace("/home");
    } catch (err: any) {
      setFormError(err?.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async () => {
    setFormError(null);
    if (!validateSignup()) return;
    setSubmitting(true);
    try {
      await signup({
        full_name: sName.trim(),
        email: sEmail.trim().toLowerCase(),
        phone: sPhone.trim() || undefined,
        password: sPassword,
      });
      router.replace("/home");
    } catch (err: any) {
      setFormError(err?.message || "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    setSubmitting(true);
    try {
      const redirectUrl = Linking.createURL("auth");
      const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
      if (result.type !== "success" || !result.url) {
        setSubmitting(false);
        return;
      }
      const url = result.url;
      const hashMatch = url.match(/session_id=([^&]+)/);
      const sessionId = hashMatch ? decodeURIComponent(hashMatch[1]) : null;
      if (!sessionId) {
        setFormError("Google sign-in was cancelled");
        setSubmitting(false);
        return;
      }
      await loginWithGoogleSession(sessionId);
      router.replace("/home");
    } catch (err: any) {
      setFormError(err?.message || "Google sign-in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root} testID="auth-screen">
      <LinearGradient
        colors={[colors.cream, "#fff6ea", colors.cream]}
        style={StyleSheet.absoluteFill}
      />
      <FloatingOrbs />

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brandBlock}>
              <View style={styles.logoRing}>
                <Text style={styles.logoLetter}>M</Text>
              </View>
              <Text style={styles.brandName}>MichaCare</Text>
              <Text style={styles.brandTagline}>Timeless rituals. Radiant skin.</Text>
            </View>

            <View style={styles.cardWrap}>
              <BlurView intensity={40} tint="light" style={styles.card}>
                <View style={styles.cardTint}>
                  {/* Tab switcher */}
                  <View style={styles.tabs} testID="auth-tabs">
                    <Pressable
                      testID="tab-login"
                      onPress={() => setTab("login")}
                      style={[styles.tab, tab === "login" && styles.tabActive]}
                    >
                      <Text style={[styles.tabText, tab === "login" && styles.tabTextActive]}>
                        Sign In
                      </Text>
                    </Pressable>
                    <Pressable
                      testID="tab-signup"
                      onPress={() => setTab("signup")}
                      style={[styles.tab, tab === "signup" && styles.tabActive]}
                    >
                      <Text style={[styles.tabText, tab === "signup" && styles.tabTextActive]}>
                        Create Account
                      </Text>
                    </Pressable>
                  </View>

                  <Animated.View style={fadeStyle}>
                    {tab === "login" ? (
                      <View testID="login-form">
                        <Field
                          testID="login-email"
                          icon="mail"
                          placeholder="Email address"
                          value={lEmail}
                          onChangeText={setLEmail}
                          autoCapitalize="none"
                          keyboardType="email-address"
                          error={lErrors.email}
                        />
                        <Field
                          testID="login-password"
                          icon="lock"
                          placeholder="Password"
                          value={lPassword}
                          onChangeText={setLPassword}
                          secureTextEntry={!lShowPw}
                          rightIcon={lShowPw ? "eye-off" : "eye"}
                          onRightPress={() => setLShowPw((v) => !v)}
                          error={lErrors.password}
                        />
                        <View style={styles.row}>
                          <Pressable
                            testID="remember-me"
                            style={styles.rowLeft}
                            onPress={() => setLRemember((v) => !v)}
                          >
                            <View style={[styles.checkbox, lRemember && styles.checkboxOn]}>
                              {lRemember && <Feather name="check" size={12} color="#fff" />}
                            </View>
                            <Text style={styles.rememberText}>Remember me</Text>
                          </Pressable>
                          <Pressable testID="forgot-password">
                            <Text style={styles.link}>Forgot password?</Text>
                          </Pressable>
                        </View>

                        {formError ? (
                          <Text style={styles.formError} testID="login-error">
                            {formError}
                          </Text>
                        ) : null}

                        <PrimaryButton
                          testID="login-submit-button"
                          label={submitting ? "Signing in…" : "Sign In"}
                          onPress={handleLogin}
                          disabled={submitting}
                          shimmerStyle={shimmerStyle}
                        />
                      </View>
                    ) : (
                      <View testID="signup-form">
                        <Field
                          testID="signup-name"
                          icon="user"
                          placeholder="Full name"
                          value={sName}
                          onChangeText={setSName}
                          error={sErrors.name}
                        />
                        <Field
                          testID="signup-email"
                          icon="mail"
                          placeholder="Email address"
                          value={sEmail}
                          onChangeText={setSEmail}
                          autoCapitalize="none"
                          keyboardType="email-address"
                          error={sErrors.email}
                        />
                        <Field
                          testID="signup-phone"
                          icon="phone"
                          placeholder="Phone number (optional)"
                          value={sPhone}
                          onChangeText={setSPhone}
                          keyboardType="phone-pad"
                          error={sErrors.phone}
                        />
                        <Field
                          testID="signup-password"
                          icon="lock"
                          placeholder="Password"
                          value={sPassword}
                          onChangeText={setSPassword}
                          secureTextEntry={!sShowPw}
                          rightIcon={sShowPw ? "eye-off" : "eye"}
                          onRightPress={() => setSShowPw((v) => !v)}
                          error={sErrors.password}
                        />
                        <StrengthMeter value={strength} />
                        <Field
                          testID="signup-confirm"
                          icon="lock"
                          placeholder="Confirm password"
                          value={sConfirm}
                          onChangeText={setSConfirm}
                          secureTextEntry={!sShowPw}
                          error={sErrors.confirm}
                        />

                        <Pressable
                          testID="terms-checkbox"
                          style={styles.termsRow}
                          onPress={() => setSTerms((v) => !v)}
                        >
                          <View style={[styles.checkbox, sTerms && styles.checkboxOn]}>
                            {sTerms && <Feather name="check" size={12} color="#fff" />}
                          </View>
                          <Text style={styles.termsText}>
                            I agree to the <Text style={styles.link}>Terms</Text> and{" "}
                            <Text style={styles.link}>Privacy Policy</Text>
                          </Text>
                        </Pressable>
                        {sErrors.terms ? (
                          <Text style={styles.fieldError}>{sErrors.terms}</Text>
                        ) : null}

                        {formError ? (
                          <Text style={styles.formError} testID="signup-error">
                            {formError}
                          </Text>
                        ) : null}

                        <PrimaryButton
                          testID="signup-submit-button"
                          label={submitting ? "Creating account…" : "Create Account"}
                          onPress={handleSignup}
                          disabled={submitting}
                          shimmerStyle={shimmerStyle}
                        />
                      </View>
                    )}
                  </Animated.View>

                  <View style={styles.dividerRow}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>or continue with</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <View style={styles.socialRow}>
                    <Pressable
                      testID="google-signin"
                      style={styles.socialBtn}
                      onPress={handleGoogle}
                      disabled={submitting}
                    >
                      <Feather name="chrome" size={18} color={colors.onSurface} />
                      <Text style={styles.socialText}>Google</Text>
                    </Pressable>
                    <Pressable testID="apple-signin" style={styles.socialBtn} disabled>
                      <Feather name="command" size={18} color={colors.onSurface} />
                      <Text style={styles.socialText}>Apple</Text>
                    </Pressable>
                  </View>
                </View>
              </BlurView>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ---------- Subcomponents ----------

type FieldProps = {
  testID?: string;
  icon: keyof typeof Feather.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: "default" | "email-address" | "phone-pad";
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightPress?: () => void;
  error?: string;
};

const Field: React.FC<FieldProps> = ({
  testID,
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  autoCapitalize = "sentences",
  keyboardType = "default",
  rightIcon,
  onRightPress,
  error,
}) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: spacing.md }}>
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputWrapFocused,
          error && styles.inputWrapError,
        ]}
      >
        <Feather name={icon} size={16} color={colors.onSurfaceSecondary} />
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.onSurfaceSecondary}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          style={styles.input}
        />
        {rightIcon && (
          <Pressable onPress={onRightPress} hitSlop={10} testID={`${testID}-toggle`}>
            <Feather name={rightIcon} size={16} color={colors.onSurfaceSecondary} />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
};

const StrengthMeter: React.FC<{ value: 0 | 1 | 2 | 3 }> = ({ value }) => {
  const bars = [0, 1, 2];
  const label = value === 0 ? " " : value === 1 ? "Weak" : value === 2 ? "Good" : "Strong";
  const color = value <= 1 ? colors.error : value === 2 ? colors.gold : colors.success;
  return (
    <View style={styles.strengthWrap} testID="password-strength">
      <View style={styles.strengthBars}>
        {bars.map((i) => (
          <View
            key={i}
            style={[
              styles.strengthBar,
              { backgroundColor: i < value ? color : colors.divider },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.strengthLabel, { color }]}>{label}</Text>
    </View>
  );
};

const PrimaryButton: React.FC<{
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID: string;
  shimmerStyle: any;
}> = ({ label, onPress, disabled, testID, shimmerStyle }) => (
  <Pressable
    testID={testID}
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.cta,
      pressed && !disabled && { transform: [{ scale: 0.98 }] },
      disabled && { opacity: 0.7 },
    ]}
  >
    <LinearGradient
      colors={[colors.gold, colors.goldDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
    <Animated.View style={[styles.shimmer, shimmerStyle]} pointerEvents="none" />
    <Text style={styles.ctaText}>{label}</Text>
  </Pressable>
);

// ---------- Styles ----------

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["2xl"],
    paddingTop: spacing.lg,
  },
  brandBlock: {
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  logoRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.6)",
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  logoLetter: {
    fontFamily: fonts.display,
    fontSize: 34,
    color: colors.goldDark,
    lineHeight: 42,
  },
  brandName: {
    fontFamily: fonts.display,
    fontSize: 32,
    color: colors.onSurface,
    marginTop: spacing.sm,
    letterSpacing: 1,
  },
  brandTagline: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceSecondary,
    marginTop: spacing.xs,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  cardWrap: {
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(212,165,116,0.35)",
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 8,
  },
  card: { width: "100%" },
  cardTint: {
    backgroundColor: colors.glassTint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: colors.surfaceSecondary,
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  tabText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceSecondary,
    letterSpacing: 0.5,
  },
  tabTextActive: { color: colors.onSurface, fontWeight: "600" },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surfaceTertiary,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === "ios" ? 14 : 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputWrapFocused: { borderColor: colors.gold, backgroundColor: colors.surfaceSecondary },
  inputWrapError: { borderColor: colors.error },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.onSurface,
    paddingVertical: 0,
  },
  fieldError: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.error,
    marginTop: 4,
    marginLeft: spacing.xs,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  rememberText: { fontFamily: fonts.body, fontSize: 12, color: colors.onSurface },
  link: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.goldDark,
    fontWeight: "600",
  },

  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  termsText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceSecondary,
    lineHeight: 18,
  },

  strengthWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  strengthBars: { flexDirection: "row", gap: 4, flex: 1 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontFamily: fonts.body, fontSize: 11, minWidth: 44, textAlign: "right" },

  formError: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.error,
    marginBottom: spacing.md,
    textAlign: "center",
  },

  cta: {
    marginTop: spacing.sm,
    height: 52,
    borderRadius: radius.pill,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaText: {
    fontFamily: fonts.body,
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 1,
  },
  shimmer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 140,
    backgroundColor: "rgba(255,255,255,0.35)",
    transform: [{ skewX: "-20deg" }],
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.divider },
  dividerText: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceSecondary,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  socialRow: { flexDirection: "row", gap: spacing.md },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surfaceSecondary,
  },
  socialText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurface,
    fontWeight: "500",
  },
});
