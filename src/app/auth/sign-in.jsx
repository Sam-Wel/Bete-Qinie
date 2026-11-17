import { useState } from "react";
import { Text } from "react-native";
import { Link, router } from "expo-router";
import { supabase } from "../../lib/supabaseClient";
import { ScreenContainer, Card, TextField, Button, ScreenHeader } from "../../components/ui";
import { colors, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

export default function SignIn() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.replace("/");
    }
  };

  return (
    <ScreenContainer scroll keyboardAvoiding center>
      <Card style={{ width: "100%", maxWidth: 420, gap: spacing.md }}>
        <ScreenHeader
          title={t("auth.signInTitle")}
          onBack={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />

        {error ? (
          <Text style={[typography.body, { color: colors.dangerDark, textAlign: "center" }]}>
            {error}
          </Text>
        ) : null}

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

        <Link href="/auth/forgot-password" style={{ alignSelf: "flex-end", marginTop: -spacing.xs }}>
          <Text style={[typography.caption, { color: colors.primaryDark }]}>{t("auth.forgot")}</Text>
        </Link>

        <Button variant="primary" loading={loading} onPress={handleSubmit} style={{ marginTop: spacing.sm }}>
          {t("auth.signIn")}
        </Button>

        <Link href="/auth/sign-up" style={{ alignSelf: "center", marginTop: spacing.xs }}>
          <Text style={[typography.body, { color: colors.primary }]}>
            {t("auth.noAccount")}
          </Text>
        </Link>
      </Card>
    </ScreenContainer>
  );
}
