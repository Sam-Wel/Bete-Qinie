import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Block, Eyebrow } from "../../components/home/parts";
import { ScreenContainer } from "../../components/ui";
import { useDayNote } from "../../hooks/useDayNote";
import { useHomePosts } from "../../hooks/useHomePosts";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { useLexiconWordOfDay } from "../../hooks/useLexicon";
import { buildNote, fatherOf, isTime, NOTE_TIMES, timeLabel, wordOfRow } from "../../lib/dayNote";
import { zikirToday } from "../../lib/zikirToday";
import { colors, fontFamily, radii, spacing } from "../../theme";

// ናይ መዓልቲ መልእኽቲ · the day's note: one opt-in web push a day. Off until turned on here.
export default function DayNote() {
  const t = useT();
  const { lang } = useAppLanguage();
  const dn = useDayNote();
  const day = useLexiconWordOfDay();
  const now = useMemo(() => new Date(), []);
  const { fathers } = useHomePosts(null, now.getTime());
  const [other, setOther] = useState(false);
  const [draft, setDraft] = useState("");
  const [badTime, setBadTime] = useState(false);
  const s = dn.settings;
  const custom = !NOTE_TIMES.includes(s.send_at);

  const note = useMemo(
    () =>
      buildNote({
        lang,
        word: wordOfRow(day.word, lang),
        saints: zikirToday(now, 3),
        father: fatherOf(fathers),
        show: { word: s.show_word, saints: s.show_saints, fathers: s.show_fathers },
      }),
    [lang, day.word, now, fathers, s.show_word, s.show_saints, s.show_fathers]
  );

  const setTime = (v) => {
    setBadTime(false);
    dn.change({ send_at: v });
  };
  const submitOther = () => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(draft.trim());
    const v = m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
    if (!isTime(v)) return setBadTime(true);
    setOther(false);
    setTime(v);
  };
  const toggleSwitch = () => (dn.on ? dn.turnOff() : dn.turnOn());

  const disabledReason = dn.support === "unsupported" ? "daynote.unsupported" : dn.support === "no-key" ? "daynote.notReady" : null;
  const errorKey = dn.error === "denied" ? "daynote.denied" : dn.error ? "daynote.error" : dn.perm === "denied" && !dn.on && dn.support === "ready" ? "daynote.denied" : null;

  return (
    <ScreenContainer scroll contentContainerStyle={styles.page}>
      <Text style={styles.intro}>{t("daynote.intro")}</Text>

      {dn.loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          <View accessibilityLabel={t("daynote.switch")} style={[styles.card, styles.switchRow]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.switchTitle}>{t("daynote.switch")}</Text>
              <Text style={styles.small}>{disabledReason ? t(disabledReason) : dn.on ? t("daynote.on", { time: timeLabel(s.send_at) }) : t("daynote.off")}</Text>
            </View>
            <Pressable
              onPress={toggleSwitch}
              disabled={Boolean(disabledReason) || dn.busy || dn.support === "ios"}
              accessibilityRole="switch"
              accessibilityState={{ checked: dn.on, disabled: Boolean(disabledReason) || dn.support === "ios" }}
              accessibilityLabel={t("daynote.switch")}
              style={[styles.track, dn.on && styles.trackOn, (disabledReason || dn.support === "ios") && { opacity: 0.45 }]}
            >
              <View style={[styles.knob, dn.on && styles.knobOn]} />
            </Pressable>
          </View>
          {errorKey ? <Text accessibilityRole="alert" style={styles.errorText}>{t(errorKey)}</Text> : null}

          <View accessibilityLabel={t("daynote.at")} style={[styles.card, { gap: 10 }]}>
            <Eyebrow>{t("daynote.at")}</Eyebrow>
            <View style={styles.chips}>
              {NOTE_TIMES.map((v) => (
                <Chip key={v} on={s.send_at === v} label={timeLabel(v)} onPress={() => { setOther(false); setTime(v); }} />
              ))}
              <Chip on={custom || other} label={custom && !other ? timeLabel(s.send_at) : t("daynote.other")} onPress={() => { setDraft(custom ? timeLabel(s.send_at) : ""); setOther(true); }} />
            </View>
            {other ? (
              <View style={styles.otherRow}>
                <TextInput
                  value={draft}
                  onChangeText={(v) => { setDraft(v); setBadTime(false); }}
                  onSubmitEditing={submitOther}
                  placeholder={t("daynote.otherHint")}
                  placeholderTextColor={colors.textMuted}
                  accessibilityLabel={t("daynote.otherHint")}
                  keyboardType="numbers-and-punctuation"
                  style={styles.otherInput}
                />
                <Pressable onPress={submitOther} accessibilityRole="button" style={styles.primaryBtn}>
                  <Text style={styles.primaryText}>{t("daynote.otherSet")}</Text>
                </Pressable>
              </View>
            ) : null}
            {badTime ? <Text accessibilityRole="alert" style={styles.errorText}>{t("daynote.otherBad")}</Text> : null}
          </View>

          {dn.user ? (
          <>
          <View accessibilityLabel={t("daynote.shows")} style={[styles.card, { paddingVertical: 6 }]}>
            <Eyebrow style={{ paddingTop: 8, paddingBottom: 4 }}>{t("daynote.shows")}</Eyebrow>
            <Check on={s.show_word} title={t("daynote.word")} note={t("daynote.wordNote")} onPress={() => dn.change({ show_word: !s.show_word })} />
            <Check on={s.show_saints} title={t("daynote.saints")} note={t("daynote.saintsNote")} onPress={() => dn.change({ show_saints: !s.show_saints })} />
            <Check on={s.show_fathers} title={t("daynote.fathers")} note={t("daynote.fathersNote")} onPress={() => dn.change({ show_fathers: !s.show_fathers })} last />
          </View>

          <View accessibilityLabel={t("daynote.preview")} style={{ gap: 8 }}>
            <Eyebrow>{t("daynote.preview")}</Eyebrow>
            {note ? (
              <View style={styles.push}>
                <View style={styles.pushIcon}><Text style={styles.pushIconText}>ቅ</Text></View>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <View style={styles.pushHead}>
                    <Text style={styles.pushApp}>ቤተ ቅኔ</Text>
                    <Text style={styles.small}>{timeLabel(s.send_at)}</Text>
                  </View>
                  <Text style={styles.pushTitle}>{note.title}</Text>
                  <Text style={styles.pushBody}>{note.body}</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.small}>{t("daynote.previewEmpty")}</Text>
            )}
          </View>
          </>
          ) : (
            <Block label={t("daynote.title")}>
              <Text style={styles.body}>{t("daynote.signIn")}</Text>
              <Pressable onPress={() => router.navigate("/auth/sign-in")} accessibilityRole="button" style={styles.primaryBtn}>
                <Text style={styles.primaryText}>{t("home.signIn")}</Text>
              </Pressable>
            </Block>
          )}
        </>
      )}

      {dn.support === "ios" ? (
        <View style={styles.ios}>
          <Text style={styles.iosTitle}>{t("daynote.ios.title")}</Text>
          <Text style={styles.iosBody}>{t("daynote.ios.body")}</Text>
        </View>
      ) : null}
      <Text style={styles.small}>{t("daynote.permission")}</Text>
    </ScreenContainer>
  );
}

function Chip({ on, label, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={({ hovered }) => [styles.chip, on && styles.chipOn, hovered && !on && { backgroundColor: colors.surfaceMuted }]}>
      <Text style={[styles.chipText, on && { fontFamily: fontFamily.latinBold }]}>{label}</Text>
    </Pressable>
  );
}

function Check({ on, title, note, onPress, last }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={[styles.check, !last && styles.checkLine]}>
      <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.checkTitle}>{title}</Text>
        <Text style={styles.small}>{note}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  intro: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.textSecondary },
  body: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 23, color: colors.textPrimary },
  small: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  errorText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.danger },
  card: { padding: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg + 4 },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  switchTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  track: { width: 52, height: 32, borderRadius: 16, backgroundColor: colors.borderMuted, justifyContent: "center" },
  trackOn: { backgroundColor: colors.primaryDark },
  knob: { position: "absolute", top: 3, left: 3, width: 26, height: 26, borderRadius: 13, backgroundColor: "#FFFFFF" },
  knobOn: { left: 23 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  chipOn: { borderWidth: 2, borderColor: colors.primaryDark, backgroundColor: colors.primaryLight },
  chipText: { fontFamily: fontFamily.latinRegular, fontSize: 15, color: colors.textPrimary },
  otherRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  otherInput: { flex: 1, minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, fontFamily: fontFamily.latinRegular, fontSize: 16, color: colors.textPrimary, outlineStyle: "none" },
  primaryBtn: { minHeight: 44, paddingHorizontal: 18, borderRadius: radii.md, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center", alignSelf: "flex-start" },
  primaryText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.onPrimary },
  check: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 10, minHeight: 44 },
  checkLine: { borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  checkTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  box: { width: 22, height: 22, marginTop: 1, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  tick: { color: colors.onPrimary, fontSize: 14, fontWeight: "700", lineHeight: 16 },
  push: { flexDirection: "row", gap: 10, padding: 12, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pushIcon: { width: 38, height: 38, borderRadius: 9, backgroundColor: "#2B2013", alignItems: "center", justifyContent: "center" },
  pushIconText: { color: "#E6B85C", fontFamily: fontFamily.ethiopicBold, fontSize: 20 },
  pushHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  pushApp: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.textPrimary },
  pushTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  pushBody: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: colors.textPrimary },
  ios: { gap: 4, padding: 14, borderRadius: radii.lg, backgroundColor: colors.primaryLight },
  iosTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: "#4a3517" },
  iosBody: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: "#4a3517" },
});
