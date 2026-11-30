import { StyleSheet, View, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { FB_auth } from "../../../database/firebase";
import { guardRateLimit } from "../../../services/rateLimiter";
import { useState } from "react";
import AppText from "../../components/AppText";
import AppButton from "../../components/AppButton";
import { colors, spacing, radius } from "../../../constants/theme";
import { FontAwesome5 } from "@expo/vector-icons";

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isHidden, setIsHidden] = useState(true);

  const signUp = async () => {
    //3 sign-ups per hour per device (no uid yet, and keying by email is trivially bypassed)
    if (!(await guardRateLimit("signUp", "device"))) return;

    try {
      await createUserWithEmailAndPassword(FB_auth, email, password);
      router.replace("/username");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.body}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.backBtn}
        ></Pressable>
        <AppText weight="bold" style={styles.title}>
          Sign Up
        </AppText>

        <View style={styles.fieldGroup}>
          <AppText weight="medium" style={styles.fieldLabel}>
            Email
          </AppText>
          <TextInput
            placeholder="Email"
            onChangeText={setEmail}
            value={email}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.textInput}
          ></TextInput>
        </View>

        <View style={styles.fieldGroup}>
          <AppText weight="medium" style={styles.fieldLabel}>
            Password
          </AppText>
          <View style={styles.pwEntryRow}>
            <TextInput
              placeholder="Password"
              onChangeText={setPassword}
              value={password}
              secureTextEntry={isHidden}
              style={[styles.textInput, styles.pwInput]}
            ></TextInput>
            <FontAwesome5
              name="eye"
              size={18}
              hitSlop={10}
              style={styles.peak}
              color={colors.textMuted}
              onPress={() => {
                setIsHidden(!isHidden);
              }}
            />
          </View>
        </View>

        <AppButton
          title="Sign up"
          onPress={signUp}
          variant="primary"
          style={styles.signUpBtn}
        />

        <Pressable onPress={() => router.push("/login")} hitSlop={8}>
          <AppText weight="regular" style={styles.loginLink}>
            Already have an account? Log in
          </AppText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  body: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  backBtn: {
    alignSelf: "flex-start",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    color: colors.ink,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  fieldLabel: {
    fontSize: 12,
    letterSpacing: 0.5,
    color: colors.textMuted,
  },
  pwEntryRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  peak: {
    marginHorizontal: spacing.sm,
    position: "absolute",
    right: spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.ink,
    fontFamily: "Pretendard_Regular",
  },
  pwInput: {
    paddingRight: spacing.xl,
    flex: 1,
  },
  signUpBtn: {
    marginTop: spacing.sm,
  },
  loginLink: {
    fontSize: 13,
    color: colors.sage,
    textAlign: "center",
  },
});
