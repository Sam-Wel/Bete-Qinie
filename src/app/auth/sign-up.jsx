import { useState } from "react";
import { Platform, Text } from "react-native";
import { Link, router } from "expo-router";
import { supabase } from "../../lib/supabaseClient";
import { ScreenContainer, Card, TextField, Button, ScreenHeader } from "../../components/ui";
import { colors, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

export default function SignUp() {
  const t = useT();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        // Without this the confirmation link points at the Supabase project's Site URL.
        emailRedirectTo: Platform.OS === "web" ? `${window.location.origin}/` : undefined,
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.session) {
      router.replace("/");
    } else {
      setMessage(t("auth.checkEmail"));
    }
  };

  return (
    <ScreenContainer scroll keyboardAvoiding center>
      <Card style={{ width: "100%", maxWidth: 420, gap: spacing.md }}>
        <ScreenHeader
          title={t("auth.signUpTitle")}
          onBack={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />

        {error ? (
          <Text style={[typography.body, { color: colors.dangerDark, textAlign: "center" }]}>
            {error}
          </Text>
        ) : null}
        {message ? (
          <Text style={[typography.body, { color: colors.success, textAlign: "center" }]}>
            {message}
          </Text>
        ) : null}

        <TextField
          label={t("auth.displayName")}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder={t("auth.nameHint")}
        />

        <TextField
          label={t("auth.email")}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        <TextField
          label={t("auth.password")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
        />

        <Button variant="primary" loading={loading} onPress={handleSubmit} style={{ marginTop: spacing.sm }}>
          {t("auth.create")}
        </Button>

        <Link href="/auth/sign-in" style={{ alignSelf: "center", marginTop: spacing.xs }}>
          <Text style={[typography.body, { color: colors.primary }]}>
            {t("auth.haveAccount")}
          </Text>
        </Link>
      </Card>
    </ScreenContainer>
  );
}
