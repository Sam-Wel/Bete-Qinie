import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Constants from "expo-constants";
import { router } from "expo-router";
import { Button, Icon } from "../../components/ui";
import { WordCard } from "../../components/WordCard";
import { ART } from "../../components/manuscript/art";
import { Harag } from "../../components/manuscript/Harag";
import { Story } from "../../components/manuscript/Story";
import { useLexicon } from "../../hooks/useLexicon";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

const CONTACT_EMAIL = "samuel.fessehaye477@gmail.com";

// Each part of the app, told in the chapter where a learner meets it.
const PART = {
  dictionary: { href: "/dictionary", title: "መዝገበ ቃላት", nameKey: "nav.dictionary" },
  verbs: { href: "/verb-roots", title: "ግሲ", nameKey: "nav.verbs" },
  today: { href: "/today", title: "ዮም", nameKey: "nav.today" },
  review: { href: "/review", title: "ቀጸላ", nameKey: "nav.review" },
  quiz: { href: "/verb-quiz", title: "ግሲ ፈተና", nameKey: "nav.quiz" },
  games: { href: "/game", title: "ተውኔት", nameKey: "nav.games" },
  meters: { href: "/meaqeni", title: "መዐቀኒ", nameKey: "nav.meters" },
  zema: { href: "/zema", title: "ዜማ", nameKey: "nav.chant" },
  blog: { href: "/blog", title: "ቅኔ አበው", nameKey: "about.classical" },
};

const keyOf = (part) => Object.keys(PART).find((k) => PART[k] === part);

const SEBERE = { ti: ["ሰበረ"], am: ["ሰበረ"], en: ["break", "shatter"] };
// Every book the app draws on, credited in the colophon (Samuel, Dec 24 2026: list them all).
const BOOKS = [
  { title: "መጽሐፈ ግስ ወሰዋስው", use: "words" },
  { title: "ፈለገ ግስ", by: "መምህር ዮናስ ሓጎስ", use: "wordsGrammar" },
  { title: "መጽሐፈ ግስ ወሰዋስው (ዘማር ይስሐቅ)", by: "ማር ይስሐቅ ተክለማርያም", use: "words" },
  { title: "መጽሐፈ ሰዋስው ወግስ ወመዝገበ ቃላት ሐዲስ", by: "አለቃ ኪዳነ ወልድ ክፍሌ", use: "words" },
  { title: "ምእላደ ቃላት ዘጥንታዊ ግእዝ", use: "words" },
  { title: "ቅኔ አገባብ ና ተገብሮ ና ገቢር", by: "የኔታ ዕዝራ (ቀሲስ ገብረሕይወት ተወፊዮ)", use: "grammar" },
  { title: "ጎሐ ጽባሕ ዘቅኔ", by: "መምህር መርሐ ጽድቅ እሸቴ", use: "grammar" },
  { title: "የወር ታሪክ", use: "calendar" },
  { title: "ሰምና ወርቅ", use: "calendar" },
  { title: "ስንክሳር · ግጻዌ", use: "readings" },
];

// The paintings on this page, credited again in the colophon.
const PAINTINGS = [ART.ewostatewos, ART.luke];

function Parts({ items }) {
  const t = useT();
  return (
    <View style={styles.parts}>
      {items.map((part, i) => (
        <Pressable
          key={part.href}
          onPress={() => router.navigate(part.href)}
          accessibilityRole="link"
          style={({ hovered, pressed }) => [styles.part, i < items.length - 1 && styles.partLine, (hovered || pressed) && styles.partHover]}
        >
          <View style={styles.partText}>
            <Text style={styles.partTitle}>
              {part.title} <Text style={styles.partEnglish}>{t(part.nameKey)}</Text>
            </Text>
            <Text style={styles.partLine2}>{t(`about.part.${keyOf(part)}`)}</Text>
          </View>
          <Icon name="chevron-forward" size={16} color={colors.textSecondary} />
        </Pressable>
      ))}
    </View>
  );
}

// ስለ ቤተ ቅኔ: what the app is for, told in seven chapters like a manuscript, ending with
// a colophon (version, sources, the paintings' credits, and whom to write to).
export default function About() {
  const { release } = useLexicon();
  const appVersion = Constants.expoConfig?.version;
  const t = useT();

  const chapters = [
    {
      key: "school",
      title: "ቅኔ ቤት",
      english: t("about.ch.school"),
      art: ART.ewostatewos,
      motion: "pushin",
      lead: (
        <View>
          <Text style={styles.opening}>ቤተ ቅኔ</Text>
          <Text style={styles.openingLine}>{t("about.lead")}</Text>
        </View>
      ),
      body: (
        <Text style={styles.body}>
          {t("about.school")}
        </Text>
      ),
    },
    {
      key: "books",
      title: "መጻሕፍት",
      english: t("about.ch.books"),
      art: ART.luke,
      sweep: true,
      body: (
        <>
          <Text style={styles.body}>
            {t("about.books1")}
          </Text>
          <Text style={styles.body}>
            {t("about.booksFrom")}
            <Text style={styles.rubric}>መጽሐፈ ግስ ወሰዋስው</Text>
            {t("about.and")}
            <Text style={styles.rubric}>ፈለገ ግስ</Text>
            {t("about.end")}
          </Text>
        </>
      ),
    },
    {
      key: "words",
      title: "ቃላት",
      english: t("about.ch.words"),
      body: (
        <>
          <Text style={styles.body}>
            {t("about.words")}
          </Text>
          <WordCard word="ሰበረ" meanings={SEBERE} formsOpen />
          <Parts items={[PART.dictionary, PART.verbs]} />
        </>
      ),
    },
    {
      key: "day",
      title: "ዕለት",
      english: t("about.ch.day"),
      body: (
        <>
          <Text style={styles.body}>
            {t("about.day")}
          </Text>
          <Parts items={[PART.today, PART.review, PART.quiz]} />
        </>
      ),
    },
    {
      key: "qine",
      title: "ቅኔ ወዜማ",
      english: t("about.ch.qine"),
      body: (
        <>
          <Text style={styles.body}>
            {t("about.qine")}
          </Text>
          <Parts items={[PART.meters, PART.zema, PART.blog]} />
        </>
      ),
    },
    {
      key: "games",
      title: "ተውኔት",
      english: t("about.ch.games"),
      body: (
        <>
          <Text style={styles.body}>
            {t("about.games")}
          </Text>
          <Parts items={[PART.games]} />
        </>
      ),
    },
    {
      key: "begin",
      title: "ዮም",
      english: t("about.ch.begin"),
      body: (
        <>
          <Text style={styles.body}>{t("about.begin")}</Text>
          <Button onPress={() => router.navigate("/today")} style={styles.begin}>
            {t("about.beginButton")}
          </Button>
        </>
      ),
    },
  ];

  const colophon = (
    <View style={styles.colophon}>
      <Harag pattern="checker" thickness={13} />
      <Text style={styles.colophonTitle}>{t("colophon.title")}</Text>
      <Text style={styles.body}>{t("colophon.dev")}</Text>
      <View style={styles.versions}>
        <View style={styles.versionRow}>
          <Text style={styles.versionLabel}>{t("colophon.app")}</Text>
          <Text style={styles.versionValue}>{appVersion || "—"}</Text>
        </View>
        <View style={styles.versionRow}>
          <Text style={styles.versionLabel}>{t("colophon.data")}</Text>
          <Text style={styles.versionValue}>{release ? t("colophon.released", { v: release.tag.replace(/^data-/, ""), date: release.released_on }) : "—"}</Text>
        </View>
      </View>
      <Text style={styles.label}>{t("colophon.books")}</Text>
      {BOOKS.map((b) => (
        <Text key={b.title} style={styles.credit}>
          <Text style={styles.rubric}>{b.title}</Text>
          {b.by ? ` · ${b.by}` : ""}
          {` · ${t(`colophon.use.${b.use}`)}`}
        </Text>
      ))}
      <Text style={styles.body}>{t("colophon.bible")}</Text>
      <Text style={styles.label}>{t("colophon.paintings")}</Text>
      {PAINTINGS.map((art) => (
        <Text key={art.base} style={styles.credit}>
          {art.credit}
        </Text>
      ))}
      <Text style={styles.label}>{t("colophon.contact")}</Text>
      <Text style={styles.body}>{t("colophon.write")}</Text>
      <Pressable
        onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("ቤተ ቅኔ")}`)}
        accessibilityRole="link"
        style={({ hovered }) => [styles.mail, hovered && styles.partHover]}
      >
        <Icon name="mail-outline" size={18} color={colors.primaryDark} />
        <Text style={styles.mailText} selectable>
          {CONTACT_EMAIL}
        </Text>
      </Pressable>
    </View>
  );

  return <Story chapters={chapters} footer={colophon} />;
}

const styles = StyleSheet.create({
  opening: { fontFamily: fontFamily.ethiopicBold, fontSize: 56, lineHeight: 78, color: colors.rubric },
  openingLine: { ...typography.bodySemiBold, fontSize: 20, lineHeight: 28, color: colors.textPrimary },
  body: { fontFamily: fontFamily.latinRegular, fontSize: 17, lineHeight: 27, color: colors.textPrimary, maxWidth: 620 },
  rubric: { fontFamily: fontFamily.ethiopicBold, color: colors.rubric },
  begin: { alignSelf: "flex-start" },
  parts: { borderWidth: 1, borderColor: colors.borderMuted, borderRadius: radii.md, overflow: "hidden", backgroundColor: colors.surface },
  part: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md },
  partLine: { borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  partHover: { backgroundColor: colors.surfaceMuted },
  partText: { flex: 1, gap: 2 },
  partTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  partEnglish: { fontFamily: fontFamily.latinRegular, fontSize: 13, color: colors.textSecondary },
  partLine2: { fontFamily: fontFamily.latinRegular, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  colophon: { paddingTop: 72, gap: spacing.sm + 2 },
  colophonTitle: { ...typography.label, color: colors.rubric, letterSpacing: 1.5, textTransform: "uppercase", marginTop: spacing.sm },
  label: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, letterSpacing: 1, color: colors.primaryDark, textTransform: "uppercase", marginTop: spacing.md },
  credit: { ...typography.caption, color: colors.textSecondary },
  versions: { gap: 6, maxWidth: 520 },
  versionRow: { flexDirection: "row", justifyContent: "space-between", gap: spacing.md },
  versionLabel: { ...typography.body, color: colors.textSecondary },
  versionValue: { fontFamily: fontFamily.latinSemiBold, fontSize: 16, color: colors.textPrimary },
  mail: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    alignSelf: "flex-start",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mailText: { fontFamily: fontFamily.latinSemiBold, fontSize: 16, color: colors.primaryDark },
});
