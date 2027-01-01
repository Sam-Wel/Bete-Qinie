import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { toast } from "../Toast";
import { Icon } from "../ui";
import { useWordProgress } from "../../context/WordProgressContext";
import { formsByName } from "../../lib/lexicon";
import { toGeez } from "../../lib/geezNumerals";
import { toVerseLines } from "../../util/renderBlogContent";
import { useT } from "../../hooks/useAppLanguage";
import { colors, fontFamily, radii, spacing } from "../../theme";
import { Block, Eyebrow, Ring, SolidButton, TextLink } from "./parts";

// The blocks under the home page's hero. Each takes `d`, the page's data (see
// src/app/(app)/index.jsx), and shows an honest empty state when it has none.

const num = (n, lang) => (lang === "en" ? String(n) : toGeez(n));
const LANG_NAME = { ti: "ትግርኛ", am: "አማርኛ", en: "English" };

// ---- ዮም · Today: three ways to keep the ጧፍ lit, none required, no order ----
export function TodayBlock({ d }) {
  const t = useT();
  const { words, agebab, qineDone, signedIn } = d.today;
  const agebabText = {
    done: [t("home.agebab.full"), t("home.agebab.fullNote")],
    opened: [t("home.agebab.half"), t("home.agebab.quizWaits")],
    none: [t("home.agebab.none"), t("home.agebab.noneNote")],
  }[agebab];
  const wordsFraction = words.total ? words.done / words.total : 0;
  const agebabFraction = agebab === "done" ? 1 : agebab === "opened" ? 0.5 : 0;
  const qineText = qineDone ? [t("home.qine.doneTitle"), t("home.qine.doneNote")] : [t("home.qine.write"), signedIn ? t("home.qine.writeNote") : t("home.qine.signedOutNote")];
  return (
    <Block label={t("home.today.title")}>
      <View style={styles.titleRow}>
        <Text style={styles.h2}>{t("home.today.title")}</Text>
        <Text style={styles.small}>{t("home.today.caption")}</Text>
      </View>
      <View style={styles.rings}>
        <Pressable onPress={() => router.navigate("/today")} accessibilityRole="link" accessibilityLabel={words.total ? t("home.verbs.a11y", { done: words.done, total: words.total }) : t("home.verbs.noneToday")} style={styles.ringCell}>
          <Ring fraction={wordsFraction} color={colors.primary} name="ግሲ" />
          <Text style={styles.ringTop}>{words.total ? `${words.done} / ${words.total}` : t("home.verbs.noneToday")}</Text>
          <Text style={styles.ringNote}>{words.total ? t("home.verbs.words") : t("home.verbs.start")}</Text>
        </Pressable>
        <Pressable onPress={() => router.navigate("/agebab")} accessibilityRole="link" accessibilityLabel={t("home.agebab.a11y", { state: agebabText.join(", ") })} style={styles.ringCell}>
          <Ring fraction={agebabFraction} color={colors.rubric} name="አገባብ" />
          <Text style={styles.ringTop}>{agebabText[0]}</Text>
          <Text style={styles.ringNote}>{agebabText[1]}</Text>
        </Pressable>
        {/* ቅኔ has no ring: there is no goal to count toward, only written today or not yet */}
        <Pressable onPress={() => router.navigate(qineDone ? "/blog" : "/meaqeni")} accessibilityRole="link" accessibilityLabel={t("home.qine.a11y", { state: qineText.join(", ") })} style={styles.ringCell}>
          <Ring fraction={0} color={colors.rubric} name="ቅኔ" />
          <Text style={styles.ringTop} numberOfLines={2}>{qineText[0]}</Text>
          <Text style={styles.ringNote}>{qineText[1]}</Text>
        </Pressable>
      </View>
    </Block>
  );
}

// ---- Continue where you left off: the next አገባብ lesson ----
// "Start here": someone new follows ten existing things, one card, one dot each
function RoadCard({ d }) {
  const t = useT();
  const { step, n, done } = d.road;
  const { lang } = d;
  const lesson = step.lesson ? d.lessons.find((l) => l.id === step.lesson) : null;
  const title = lesson?.title || step.title;
  const line = lesson ? lesson.name?.[lang] || lesson.name?.en : t(`home.road.${step.id}`);
  return (
    <Block label={t("home.road.title")}>
      <Eyebrow>{t("home.road.title")}</Eyebrow>
      <View style={styles.row}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.lessonTitle} numberOfLines={2}>{title}</Text>
          {line && line !== title ? <Text style={styles.small} numberOfLines={2}>{line}</Text> : null}
        </View>
        <SolidButton onPress={() => router.navigate(step.href)}>{n > 1 ? t("home.resume") : t("home.begin")}</SolidButton>
      </View>
      <View style={styles.dots} accessible accessibilityLabel={t("home.road.a11y", { n: num(n, lang), total: num(done.length, lang) })}>
        {done.map((isDone, i) => (
          <View key={i} style={[styles.dot, isDone && styles.dotDone, i === n - 1 && styles.dotNow]} />
        ))}
      </View>
    </Block>
  );
}

export function ContinueBlock({ d }) {
  const t = useT();
  const { lang } = d;
  const lesson = d.next;
  if (d.road) return <RoadCard d={d} />;
  if (!lesson) {
    return (
      <Block label={t("home.continue")}>
        <Eyebrow>{t("home.continue")}</Eyebrow>
        <Text style={styles.body}>{t("home.continue.allDone")}</Text>
        <TextLink onPress={() => router.navigate("/agebab")}>{t("home.path.whole")}</TextLink>
      </Block>
    );
  }
  const name = lesson.name?.[lang] || lesson.name?.en || lesson.title;
  return (
    <Block label={t("home.continue")}>
      <Eyebrow>{t("home.continue")}</Eyebrow>
      <View style={styles.row}>
        <View style={styles.numTile}>
          <Text style={styles.numTileText}>{toGeez(lesson.n)}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.small}>{t("home.continue.lesson", { n: num(lesson.n, lang), total: num(d.path.total, lang) })}</Text>
          <Text style={styles.lessonTitle} numberOfLines={2}>{lesson.title}</Text>
          {name && name !== lesson.title ? <Text style={styles.small} numberOfLines={2}>{name}</Text> : null}
        </View>
        <SolidButton onPress={() => router.navigate({ pathname: "/agebab", params: { l: lesson.id } })}>{d.path.done ? t("home.resume") : t("home.begin")}</SolidButton>
      </View>
    </Block>
  );
}

// ---- ቀጸላ: what is waiting ----
export function ReviewBlock({ d, wide }) {
  const t = useT();
  const { due, mistakes, minutes, dueWords, mistakeLessons } = d.review;
  const nothing = !due && !mistakes;
  return (
    <Block label="ቀጸላ" style={styles.parchment}>
      <View style={styles.titleRow}>
        <Text style={styles.h2Red}>ቀጸላ</Text>
        <Text style={styles.small}>{t("home.review.sub")}</Text>
      </View>
      {nothing ? (
        <Text style={styles.body}>{t("home.review.nothing")}</Text>
      ) : (
        <View style={styles.stats}>
          <Stat n={due} label={t("home.review.words")} />
          <Stat n={mistakes} label={t("home.review.mistakes")} />
          <Stat n={`~${minutes}`} label={t("home.review.minutes")} />
        </View>
      )}
      {wide && dueWords.length ? (
        <View style={{ gap: 6 }}>
          <Eyebrow>{t("home.review.dueNow")}</Eyebrow>
          <View style={styles.chips}>
            {dueWords.map((w) => (
              <View key={w.id} style={styles.wordChip}><Text style={styles.wordChipText}>{w.word}</Text></View>
            ))}
            {due > dueWords.length ? <View style={styles.wordChip}><Text style={styles.small}>{t("home.review.more", { n: due - dueWords.length })}</Text></View> : null}
          </View>
        </View>
      ) : null}
      {wide && mistakeLessons.length ? (
        <View style={{ gap: 6 }}>
          <Eyebrow>{t("home.review.grammarTo")}</Eyebrow>
          <View style={styles.chips}>
            {mistakeLessons.map((l) => (
              <View key={l.lesson} style={styles.wordChip}><Text style={styles.wordChipText}>{l.title}</Text></View>
            ))}
          </View>
        </View>
      ) : null}
      {!nothing ? <SolidButton grow onPress={() => router.navigate("/review")}>{t("home.review.start")}</SolidButton> : null}
      {mistakes ? <TextLink onPress={() => router.navigate({ pathname: "/agebab", params: { tab: "mistakes" } })}>{t("home.review.mistakesLink")}</TextLink> : null}
    </Block>
  );
}

function Stat({ n, label }) {
  return (
    <View style={{ flexShrink: 1 }}>
      <Text style={styles.statN}>{n}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ---- Ideas for today's ቅኔ: from today's saints (ዝክረ ዕለት) ----
export function IdeasBlock({ d }) {
  const t = useT();
  if (!d.saints.ideas.length) return null;
  return (
    <View accessibilityLabel={t("home.ideas.title")} style={{ gap: spacing.sm + 2 }} nativeID="ideas">
      <View style={styles.titleRow}>
        <Text style={styles.h2}>{t("home.ideas.title")}</Text>
        <TextLink onPress={() => router.navigate("/zikir")}>{t("home.zikirLink")}</TextLink>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md, paddingBottom: 4 }}>
        {d.saints.ideas.map((idea) => (
          <IdeaCard key={idea.who} idea={idea} style={styles.ideaCard} />
        ))}
      </ScrollView>
    </View>
  );
}

// one idea: the saint, what he is told for in ቅኔ, and a way to write on it
export function IdeaCard({ idea, style, dark }) {
  const t = useT();
  return (
    <View style={[style, dark ? styles.ideaDark : null]}>
      <Text style={[styles.ideaWho, dark && { color: "#F6E2AC" }]}>{idea.who}</Text>
      <Text style={[styles.ideaText, dark && { color: "#F3E8D0" }]} numberOfLines={dark ? 3 : 4}>{idea.text}</Text>
      <TextLink color={dark ? "#E6B85C" : colors.primaryDark} onPress={() => router.navigate("/meaqeni")}>{t("home.writeOnThis")}</TextLink>
    </View>
  );
}

// ---- Word of the day: the dictionary's word, with its verse ----
export function WordBlock({ d }) {
  const t = useT();
  const progress = useWordProgress();
  const w = d.word;
  if (!w) return null;
  const { lang } = d;
  const saved = Boolean(w.id && progress.stats[w.id]?.saved);
  const tr = w.tr || {};
  const mainLang = tr[lang]?.length ? lang : ["ti", "am", "en"].find((l) => tr[l]?.length);
  const main = mainLang ? tr[mainLang].slice(0, 3).join("፣ ") : "";
  const others = ["ti", "am", "en"].filter((l) => l !== mainLang && l !== "en" && tr[l]?.length);
  const verse = w.verse;
  const verseTr = verse ? [d.lang === "am" ? "am" : "ti", "am", "ti"].map((l) => verse.bible?.[l]?.text).find(Boolean) || verse.translation?.en : null;
  const family = formsByName(w.lex?.forms).filter((g) => g.forms.some((f) => f !== w.word)).slice(0, 3);
  const head = w.head;
  const save = () => {
    if (!w.id) return router.navigate({ pathname: "/dictionary", params: { q: w.word } });
    if (saved) {
      progress.unsave(w.id);
      toast(t("card.removed", { word: w.word }), { action: { label: t("common.undo"), onPress: () => progress.save([w.id]) } });
    } else {
      progress.save([w.id]);
      toast(t("card.saved", { word: w.word }), { action: { label: t("common.undo"), onPress: () => progress.unsave(w.id) } });
    }
  };
  return (
    <Block label={t("home.word.label")}>
      <View style={styles.titleRow}>
        <Eyebrow>{t("home.word.label")}</Eyebrow>
        <Pressable onPress={() => router.navigate("/day-note")} accessibilityRole="link" accessibilityLabel={t("daynote.title")} hitSlop={8} style={({ hovered }) => [styles.bell, hovered && { backgroundColor: colors.surfaceMuted }]}>
          <Icon name="notifications-outline" size={18} color={colors.primaryDark} />
        </Pressable>
        {head ? (
          <View accessibilityLabel={t("home.word.headNote", { head })} style={styles.headChip}>
            <Text style={styles.headChipText}>{t("home.word.head", { head })}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.wordRow}>
        <Pressable onPress={() => router.navigate({ pathname: "/dictionary", params: { q: w.word } })} accessibilityRole="link">
          <Text style={styles.headword}>{w.word}</Text>
        </Pressable>
        {main ? <Text style={[styles.meaning, mainLang === "en" && { fontFamily: fontFamily.latinRegular }]}>{main}</Text> : null}
      </View>
      {others.length ? (
        <View style={styles.langGrid}>
          {others.map((l) => (
            <View key={l} style={styles.langRow}>
              <Text style={styles.langName}>{LANG_NAME[l]}</Text>
              <Text style={styles.langText}>{tr[l].slice(0, 3).join("፣ ")}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {verse ? (
        <View style={styles.verse}>
          <Text style={styles.verseText}>{verse.text}</Text>
          {verseTr ? <Text style={styles.verseTr}>{verseTr}</Text> : null}
          {verse.reference ? <Text style={styles.verseRef}>{verse.reference}</Text> : null}
        </View>
      ) : null}
      {family.length ? (
        <View accessibilityLabel={t("home.word.family")} style={styles.chips}>
          {family.map((g) => (
            <View key={g.slot} style={styles.famChip}>
              <Text style={styles.famText}>{g.forms.find((f) => f !== w.word)}<Text style={styles.small}>{` · ${g.label}`}</Text></Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.wordActions}>
        <Pressable onPress={save} accessibilityRole="button" accessibilityState={{ checked: saved }} style={({ hovered }) => [styles.saveBtn, saved && styles.saveOn, hovered && !saved && { backgroundColor: colors.surfaceMuted }]}>
          <Text style={[styles.saveText, saved && { color: colors.success }]}>{w.id ? (saved ? t("home.word.saved") : t("home.word.save")) : t("home.word.noSave")}</Text>
        </Pressable>
        <TextLink onPress={() => router.navigate("/meaqeni")}>{t("home.word.write")}</TextLink>
      </View>
    </Block>
  );
}

// ---- አገባብ path: the lessons around the current one ----
export function PathBlock({ d, wide }) {
  const t = useT();
  const { lang } = d;
  const { done, total, best } = d.path;
  const window = d.pathWindow;
  const cur = window.find((m) => m.state === "current");
  const next = d.next;
  return (
    <Block label="አገባብ">
      <View style={styles.titleRow}>
        <Text style={styles.h2Red}>አገባብ</Text>
        {cur ? <Text style={styles.small}>{t("home.path.at", { n: num(cur.n, lang), total: num(total, lang) })}</Text> : null}
      </View>
      <View style={styles.pathRow}>
        <View style={styles.pathLine} />
        {window.map((m) => (
          <Pressable key={m.id} onPress={() => router.navigate({ pathname: "/agebab", params: { l: m.id } })} accessibilityRole="link" accessibilityLabel={`${m.title}, ${m.state}`} hitSlop={4}>
            <View style={[styles.medal, m.state === "done" && styles.medalDone, m.state === "current" && styles.medalCurrent, m.state === "next" && styles.medalNext]}>
              <Text style={[styles.medalText, m.state === "done" && { color: colors.onPrimary }, m.state === "current" && { color: colors.rubric, fontSize: 17 }, m.state === "next" && { color: colors.textMuted }]}>{toGeez(m.n)}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <View style={styles.pathFoot}>
        <Text style={[styles.small, { flexShrink: 1 }]}>
          {done ? t("home.path.done", { n: num(done, lang), score: best.score, total: best.total }) : t("home.path.none")}
          {wide && next ? ` · ${t("home.path.next", { title: `${toGeez(next.n)} ${next.title}` })}` : ""}
        </Text>
        <TextLink onPress={() => router.navigate("/agebab")}>{wide ? t("home.path.all", { n: num(total, lang) }) : t("home.path.whole")}</TextLink>
      </View>
      {wide && d.review.mistakes ? <Text style={styles.small}>{t("home.path.mistakes", { n: d.review.mistakes })}</Text> : null}
    </Block>
  );
}

// ---- ግሲ mastery bar ----
export function VerbsBlock({ d, wide }) {
  const t = useT();
  const m = d.mastery;
  const levels = [
    { key: "mastered", color: colors.mastered, label: t("home.mastery.mastered") },
    { key: "known", color: colors.success, label: t("home.mastery.known") },
    { key: "learning", color: colors.primary, label: t("home.mastery.learning") },
    { key: "new", color: colors.surfaceMuted, label: t("home.mastery.new"), outline: true },
  ];
  return (
    <Block label="ግሲ">
      <View style={styles.titleRow}>
        <Text style={styles.h2Red}>ግሲ</Text>
        {m ? <Text style={styles.small}>{t("home.mastery.met", { met: m.met.toLocaleString("en"), total: m.total.toLocaleString("en") })}</Text> : null}
      </View>
      {m ? (
        <>
          <View style={styles.bar}>
            {levels.filter((l) => !l.outline).map((l) => (m[l.key] ? <View key={l.key} style={{ flexGrow: m[l.key], flexBasis: 0, backgroundColor: l.color }} /> : null))}
            {m.new ? <View style={{ flexGrow: m.new, flexBasis: 0 }} /> : null}
          </View>
          <View style={styles.legend}>
            {levels.map((l) => (
              <View key={l.key} style={styles.legendItem}>
                <View style={[styles.swatch, { backgroundColor: l.color }, l.outline && { borderWidth: 1, borderColor: colors.border }]} />
                <Text style={styles.legendText}>{l.label} {m[l.key].toLocaleString("en")}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <View style={[styles.bar, { opacity: 0.5 }]} />
      )}
      {wide ? <TextLink onPress={() => router.navigate("/progress")}>{t("home.mastery.link")}</TextLink> : null}
    </Block>
  );
}

// ---- Your days: a map of days at work ----
export function DaysBlock({ d, wide }) {
  const t = useT();
  const cells = d.days;
  const shades = [colors.surfaceMuted, colors.primaryLight, colors.primary, colors.primaryDark];
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const { current, best } = d.streak;
  const grid = (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={wide ? styles.gridWide : styles.gridPhone}>
      {weeks.map((week, i) => (
        <View key={i} style={wide ? styles.weekCol : styles.weekRow}>
          {week.map((c) => (
            <View key={c.day} style={[styles.cell, { backgroundColor: shades[c.level] }]} />
          ))}
        </View>
      ))}
    </View>
  );
  const text = (
    <View style={{ flex: 1, gap: 4, minWidth: 0 }}>
      <Eyebrow>{t("home.days.title")}</Eyebrow>
      {current || best ? (
        <>
          <Text style={styles.bigNumber}>{t("home.days.big", { n: current })}</Text>
          <Text style={styles.small}>{t("home.days.row", { best })}</Text>
        </>
      ) : (
        <Text style={styles.body}>{t("home.days.none")}</Text>
      )}
      <Text style={styles.small}>{d.daysRange}</Text>
      <Text style={styles.small}>{t("home.days.note")}</Text>
    </View>
  );
  return (
    <Block label={t("home.days.title")} style={wide ? { gap: spacing.md } : { flexDirection: "row", alignItems: "center", gap: spacing.lg }}>
      {wide ? (
        <>
          {text}
          {grid}
        </>
      ) : (
        <>
          {grid}
          {text}
        </>
      )}
    </Block>
  );
}

// ---- From the fathers: today's public ቅኔ ----
export function FathersBlock({ d }) {
  const t = useT();
  const post = d.fathers;
  if (!post) return null;
  const lines = toVerseLines(post.content).slice(0, 2);
  return (
    <Block label={t("home.fathers.label")} style={styles.parchment}>
      <Eyebrow>{t("home.fathers.label")}</Eyebrow>
      <View style={styles.titleRow}>
        <Text style={[styles.h2Red, { fontSize: 19, flexShrink: 1 }]}>{post.title}</Text>
        {post.content_type ? <View style={styles.typeChip}><Text style={styles.small}>{post.content_type}</Text></View> : null}
      </View>
      {lines.map((line, i) => (
        <Text key={i} style={styles.verseLine}>{line}</Text>
      ))}
      <TextLink onPress={() => router.navigate({ pathname: "/blog/[id]", params: { id: String(post.id) } })}>{t("home.fathers.read")}</TextLink>
    </Block>
  );
}

export const BLOCK_VIEWS = {
  today: TodayBlock,
  continue: ContinueBlock,
  review: ReviewBlock,
  ideas: IdeasBlock,
  word: WordBlock,
  path: PathBlock,
  verbs: VerbsBlock,
  days: DaysBlock,
  fathers: FathersBlock,
};

const styles = StyleSheet.create({
  titleRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.sm, flexWrap: "wrap" },
  h2: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 26, color: colors.textPrimary },
  h2Red: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 28, color: colors.rubric },
  small: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, lineHeight: 18, color: colors.textMuted },
  body: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: colors.textPrimary },
  parchment: { backgroundColor: colors.parchment1 },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, flexWrap: "wrap" },
  rings: { flexDirection: "row", gap: 6 },
  ringCell: { flex: 1, alignItems: "center", gap: 2, minWidth: 0 },
  ringTop: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 20, color: colors.textPrimary, textAlign: "center" },
  ringNote: { fontFamily: fontFamily.ethiopicRegular, fontSize: 11, lineHeight: 16, color: colors.textMuted, textAlign: "center" },
  dots: { flexDirection: "row", gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: colors.border },
  dotDone: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  dotNow: { borderColor: colors.primary, borderWidth: 3 },
  numTile: { width: 46, height: 46, borderRadius: radii.lg, backgroundColor: colors.primaryLight, alignItems: "center", justifyContent: "center" },
  numTileText: { fontFamily: fontFamily.ethiopicBold, fontSize: 22, color: colors.rubric },
  lessonTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 26, color: colors.textPrimary },
  stats: { flexDirection: "row", gap: 22, flexWrap: "wrap" },
  statN: { fontFamily: fontFamily.latinBold, fontSize: 28, lineHeight: 34, color: colors.primaryDark },
  statLabel: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, lineHeight: 18, color: colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  wordChip: { paddingVertical: 3, paddingHorizontal: 10, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  wordChipText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 22, color: colors.textPrimary },
  ideaCard: { width: 286, gap: 8, padding: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg + 2 },
  ideaDark: { flex: 1, minWidth: 220, borderWidth: 1, borderColor: "#5a4630", backgroundColor: "rgba(255,255,255,0.04)", borderRadius: radii.lg, padding: 12 },
  ideaWho: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.rubric },
  ideaText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: colors.textPrimary },
  headChip: { paddingVertical: 3, paddingHorizontal: 9, borderRadius: radii.pill, backgroundColor: colors.primaryLight },
  headChipText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, lineHeight: 16, color: colors.primaryDark },
  bell: { width: 44, height: 44, marginVertical: -10, alignItems: "center", justifyContent: "center", borderRadius: radii.md, marginLeft: "auto" },
  wordRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: spacing.md },
  headword: { fontFamily: fontFamily.ethiopicBold, fontSize: 36, lineHeight: 48, color: colors.rubric },
  meaning: { flexShrink: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  langGrid: { gap: 2 },
  langRow: { flexDirection: "row", gap: 10 },
  langName: { width: 52, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textMuted },
  langText: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textPrimary },
  verse: { paddingVertical: 10, paddingHorizontal: 12, borderLeftWidth: 3, borderLeftColor: colors.ochre, backgroundColor: colors.parchment1, borderTopRightRadius: radii.md, borderBottomRightRadius: radii.md, gap: 3 },
  verseText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  verseTr: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 20, color: colors.textSecondary },
  verseRef: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, lineHeight: 18, color: colors.primaryDark },
  famChip: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.parchment1 },
  famText: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, lineHeight: 18, color: colors.textPrimary },
  wordActions: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm, flexWrap: "wrap" },
  saveBtn: { minHeight: 40, paddingHorizontal: 14, borderRadius: radii.md, borderWidth: 1.5, borderColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  saveOn: { borderColor: colors.success, backgroundColor: colors.successLight },
  saveText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 20, color: colors.primaryDark },
  pathRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", height: 48 },
  pathLine: { position: "absolute", left: 16, right: 16, top: 22, height: 3, backgroundColor: colors.border },
  medal: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  medalDone: { backgroundColor: colors.primaryDark },
  medalCurrent: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 3, borderColor: colors.primary },
  medalNext: { backgroundColor: colors.parchment1, borderWidth: 1.5, borderColor: colors.border },
  medalText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.textPrimary },
  pathFoot: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.sm, flexWrap: "wrap" },
  bar: { flexDirection: "row", height: 12, borderRadius: 6, overflow: "hidden", backgroundColor: colors.surfaceMuted },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  swatch: { width: 9, height: 9, borderRadius: 2 },
  legendText: { fontFamily: fontFamily.latinRegular, fontSize: 12, color: colors.textSecondary },
  gridPhone: { gap: 4 },
  weekRow: { flexDirection: "row", gap: 4 },
  gridWide: { flexDirection: "row", gap: 4, alignSelf: "flex-start" },
  weekCol: { gap: 4 },
  cell: { width: 16, height: 16, borderRadius: 4 },
  bigNumber: { fontFamily: fontFamily.latinBold, fontSize: 26, lineHeight: 32, color: colors.primaryDark },
  verseLine: { fontFamily: fontFamily.ethiopicRegular, fontSize: 17, lineHeight: 28, color: colors.textPrimary },
  typeChip: { paddingVertical: 3, paddingHorizontal: 9, borderRadius: radii.pill, backgroundColor: colors.surfaceMuted },
});
