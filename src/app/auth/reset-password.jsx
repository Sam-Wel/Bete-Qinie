import { useEffect, useState } from "react";
import { ActivityIndicator, Text } from "react-native";
import { Link, router } from "expo-router";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { ScreenContainer, Card, TextField, Button, ScreenHeader } from "../../components/ui";
import { colors, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

const MIN_LENGTH = 6; // Supabase's default minimum

// Where the "set a new password" email leads. On the web, supabase-js reads the link and
// signs the person in for this; without that (an old or reused link) there is no session.
export default function ResetPassword() {
  const t = useT();
  const { session, loading, clearPasswordRecovery } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    clearPasswordRecovery?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    if (password.length < MIN_LENGTH) {
      setError(t("auth.minLength", { n: MIN_LENGTH }));
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(error.message);
    else setDone(true);
  };

  let body;
  if (loading) {
    body = <ActivityIndicator color={colors.primary} />;
  } else if (done) {
    body = (
      <>
        <Text style={[typography.body, { color: colors.textPrimary }]}>{t("auth.changed")}</Text>
        <Button variant="primary" onPress={() => router.replace("/")}>
          {t("auth.continue")}
        </Button>
      </>
    );
  } else if (!session) {
    body = (
      <>
        <Text style={[typography.body, { color: colors.textPrimary }]}>
          {t("auth.expired")}
        </Text>
        <Link href="/auth/forgot-password" style={{ alignSelf: "center" }}>
          <Text style={[typography.body, { color: colors.primary }]}>{t("auth.newLink")}</Text>
        </Link>
      </>
    );
  } else {
    body = (
      <>
        {error ? <Text style={[typography.body, { color: colors.dangerDark, textAlign: "center" }]}>{error}</Text> : null}
        <TextField label={t("auth.newPassword")} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
        <TextField label={t("auth.typeAgain")} value={confirm} onChangeText={setConfirm} secureTextEntry autoComplete="new-password" />
        <Button variant="primary" loading={busy} onPress={handleSubmit} style={{ marginTop: spacing.sm }}>
          {t("auth.setNew")}
        </Button>
      </>
    );
  }

  return (
    <ScreenContainer scroll keyboardAvoiding center>
      <Card style={{ width: "100%", maxWidth: 420, gap: spacing.md }}>
        <ScreenHeader title={t("auth.setNewTitle")} onBack={() => router.replace("/")} />
        {body}
      </Card>
    </ScreenContainer>
  );
}
