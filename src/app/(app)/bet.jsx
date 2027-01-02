import { Fragment, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Card, Icon, ScreenContainer } from "../../components/ui";
import BET from "../../data/bet.json";
import { COURSES } from "../../data/learn";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { useAuth } from "../../context/AuthContext";
import { BookRef, usePlainRefs, useShowRefs } from "../../components/BookRef";
import { otherLang } from "../../components/PartsKey";
import { translate } from "../../i18n";
import { PART_KEYS, BASIC_PARTS, nibabKey } from "../../lib/partNames";
import { useMounted } from "../../hooks/useMounted";
import { useElderPoems } from "../../hooks/useElderPoems";
import { poemForExample } from "../../lib/poems";
import { verseOf } from "../../lib/reader";
import { blocksFor, readingOf, ruleFor, typeById, typesUsingBlock } from "../../lib/bet";
import { toGeez } from "../../lib/geezNumerals";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";

// የቅኔ ቤቶች: how each kind of ቅኔ is built, from the book ቅኔ ቍንቍኔ (data in src/data/bet.json).
// The index shows the three building blocks, the four readings and the list of forms;
// ?t=<form id> opens one form: its parts, how many letters each takes, and the book's examples.

const READING_COLOR = { tenesh: colors.readTenesh, tetay: colors.readTetay, seyaf: colors.readSeyaf, wedaqi: colors.readWedaqi };
const colorOf = (id) => READING_COLOR[id] || colors.textSecondary;
const SCALE = [1, 2, 3, 4, 5, 6, 7, 8];

// a value in the app's language: {en, ti, am} or a string that is the same in all three
const pick = (value, lang) => (typeof value === "string" ? value : (value && (value[lang] || value.en)) || "");
// numbers as the learner reads them: ፯ in ትግርኛ and አማርኛ, 7 in English
const num = (n, lang) => (lang === "en" ? String(n) : toGeez(n));
const span = ([a, b], lang) => (a === b ? num(a, lang) : `${num(a, lang)}–${num(b, lang)}`);
function pagesLabel(pages, lang) {
  const list = [...new Set(pages.flat())].sort((a, b) => a - b);
  if (!list.length) return "";
  return list.length > 1 ? `${num(list[0], lang)}–${num(list[list.length - 1], lang)}` : num(list[0], lang);
}
function typePages(type) {
  const pages = [];
  for (const ex of type.examples || []) if (ex.page) pages.push(ex.page);
  for (const u of type.units_layout || []) if (u.page) pages.push(u.page);
  if (type.why?.page) pages.push(type.why.page);
  if (type.exercise?.page) pages.push(type.exercise.page);
  return pages;
}

// text split before its last Ge'ez letter (not the ፡ ። marks after it), so that letter can be marked
function splitLast(text) {
  const chars = Array.from(text);
  for (let i = chars.length - 1; i >= 0; i--) {
    if (/[ሀ-ፚ]/.test(chars[i])) return [chars.slice(0, i).join(""), chars[i], chars.slice(i + 1).join("")];
  }
  return [text, "", ""];
}
function LastLetter({ text, style, mark }) {
  const [head, last, tail] = splitLast(text);
  return (
    <Text style={style}>
      {head}
      <Text style={mark ? styles.mark : null}>{last}</Text>
      {tail}
    </Text>
  );
}

// a part or reading as the learner's language names it (the same table as መዐቀኒ)
const partName = (t, name) => (PART_KEYS[name] ? t(`part.${PART_KEYS[name]}`) : name);
const readingName = (t, id) => (readingOf(id) ? t(nibabKey(id)) : id);

const goType = (id) => router.setParams({ t: id });
const goIndex = () => router.setParams({ t: undefined });

function ReadingChip({ id, extra }) {
  const t = useT();
  const c = colorOf(id);
  return (
    <View style={[styles.chip, { borderColor: c }]}>
      <Text style={[styles.chipText, { color: c }]}>{readingName(t, id)}{extra ? ` · ${extra}` : ""}</Text>
    </View>
  );
}

function Fact({ children }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factText}>{children}</Text>
    </View>
  );
}

function Heading({ children }) {
  return <Text style={styles.sectionTitle} accessibilityRole="header">{children}</Text>;
}

// The measurement questions Samuel is checking with his teacher (data: BET.review), for admins only.
function ReviewList({ items, titleKey }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const { isAdmin } = useAuth();
  const open = (items || []).filter((q) => q.status === "open");
  if (!isAdmin || !open.length) return null;
  return (
    <Card style={[styles.card, styles.review]}>
      <Text style={styles.reviewKicker}>{t(titleKey, { n: num(open.length, lang) })}</Text>
      <Text style={styles.gloss}>{pick(BET.review.note, lang)}</Text>
      {open.map((q) => (
        <View key={q.n} style={styles.reviewItem}>
          <Text style={styles.body}>
            {`${num(q.n, lang)}. `}
            {q.page ? <Text style={styles.gloss}>{`${t("bet.page", { p: num(q.page, lang) })} · `}</Text> : null}
            {pick(q.q, lang)}
          </Text>
          <Text style={styles.gloss}>
            {t("bet.chosen", { c: pick(q.chosen, lang) })}
            {q.inApp ? `  ·  ${t("bet.inApp")}` : ""}
          </Text>
        </View>
      ))}
    </Card>
  );
}

function Index() {
  const t = useT();
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  return (
    <>
      <Text style={styles.title}>{t("bet.title")}</Text>
      <Text style={styles.intro}>{t("bet.intro")}</Text>
      <ReviewList items={BET.review?.items} titleKey="bet.review" />

      <Heading>{t("bet.blocks")}</Heading>
      {BET.blocks.map((b) => {
        const users = typesUsingBlock(b.id);
        const ready = !!typeById(b.type)?.ready;
        return (
          <Pressable key={b.id} disabled={!ready} onPress={() => goType(b.type)} accessibilityRole="button" style={({ hovered }) => [hovered && styles.hover, styles.pressCard]}>
            <Card style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>{b.name}</Text>
                {ready ? <Icon name="chevron-forward" size={18} color={colors.textSecondary} /> : null}
              </View>
              <Text style={styles.body}>{plain(pick(b.what, lang))}</Text>
              <View style={styles.wrap}>
                {b.parts.map((p) => (
                  <View key={p} style={styles.partChip}>
                    <Text style={styles.partChipText}>{partName(t, p)}</Text>
                  </View>
                ))}
              </View>
              {users.length ? <Text style={styles.gloss}>{t("bet.usedIn", { names: users.map((u) => u.name).join(", ") })}</Text> : null}
            </Card>
          </Pressable>
        );
      })}

      <Heading>{t("bet.readings")}</Heading>
      <View style={styles.readings}>
        {BET.readings.map((r) => (
          <Card key={r.id} style={styles.readingCard}>
            <ReadingChip id={r.id} />
            <Text style={styles.body}>{plain(pick(r.what, lang))}</Text>
            <Text style={styles.examples}>{r.ex.join(" · ")}</Text>
          </Card>
        ))}
      </View>
      <Text style={styles.note}>{pick(BET.counting, lang)}</Text>

      <Heading>{t("bet.types")}</Heading>
      <View style={styles.list}>
        {BET.types.map((ty, i) => (
          <Fragment key={ty.id}>
          {ty.family && ty.family !== BET.types[i - 1]?.family && BET.types.filter((x) => x.family === ty.family).length > 1 ? <Text style={styles.family}>{ty.family}</Text> : null}
          <Pressable
            disabled={!ty.ready}
            onPress={() => goType(ty.id)}
            accessibilityRole={ty.ready ? "button" : undefined}
            style={({ hovered }) => [styles.row, i === BET.types.length - 1 && styles.rowLast, ty.ready && hovered && styles.hover, !ty.ready && styles.dim]}
          >
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>{ty.name}</Text>
              {ty.ready ? (
                <>
                  <View style={styles.wrap}>
                    <Fact>{t("bet.units", { n: num(ty.units, lang) })}</Fact>
                    {ty.zema ? <Fact>{t("bet.zema", { z: ty.zema })}</Fact> : null}
                    <Fact>{t(ty.harag ? "bet.harag.yes" : "bet.harag.no")}</Fact>
                  </View>
                  <Text style={styles.gloss}>{plain(pick(ty.summary, lang))}</Text>
                </>
              ) : (
                <Text style={styles.gloss}>{t("bet.coming")}</Text>
              )}
            </View>
            {ty.ready ? <Icon name="chevron-forward" size={18} color={colors.textSecondary} /> : null}
          </Pressable>
          </Fragment>
        ))}
      </View>
      <BookRef>
        <Text style={styles.sources}>{t("bet.source", { pages: pagesLabel([...BET.readings.map((r) => r.page), ...BET.blocks.map((b) => b.page)], lang) })}</Text>
      </BookRef>
    </>
  );
}

// the letter scale 1-8 with the cells a range covers filled in the reading's colour
function Bar({ n, readings }) {
  return (
    <View style={styles.track}>
      {SCALE.map((k) => {
        const on = k >= n[0] && k <= n[1];
        return <View key={k} style={[styles.seg, on && { backgroundColor: colorOf(readings[0]) }]} />;
      })}
    </View>
  );
}

function Scale() {
  return (
    <View style={styles.track}>
      {SCALE.map((k) => (
        <Text key={k} style={styles.scaleNo}>{k}</Text>
      ))}
    </View>
  );
}

function rangeText(range, t, lang) {
  const letters = t("bet.letters", { n: span(range.n, lang) });
  if (!range.after) return letters;
  const what = Array.isArray(range.after) ? range.after.map((id) => readingName(t, id)).join(" / ") : t(`bet.after.${range.after}`);
  return `${letters} · ${t("bet.after", { what })}`;
}

// introduce: the first time a part is met on the page, its name in the other language too
function PartRow({ part, t, lang, introduce }) {
  const showRefs = useShowRefs();
  const plain = usePlainRefs();
  const key = PART_KEYS[part.name];
  return (
    <View style={styles.part}>
      <Text style={styles.partName}>{partName(t, part.name)}</Text>
      {introduce && BASIC_PARTS.includes(key) ? (
        <Text style={styles.gloss}>
          {lang === "en" ? `${t(`part.${key}.gloss`)} · ` : ""}
          {t("part.other", { name: translate(otherLang(lang), `part.${key}`) })}
        </Text>
      ) : null}
      {likeIds(part.like).map((id) => (
        <LikeLink key={id} id={id} t={t} />
      ))}
      {(part.ranges || []).map((range, i) => (
        <View key={i} style={styles.range}>
          <View style={styles.wrap}>
            {range.r.map((id) => (
              <ReadingChip key={id} id={id} />
            ))}
          </View>
          <Bar n={range.n} readings={range.r} />
          <Text style={styles.gloss}>{rangeText(range, t, lang)}</Text>
        </View>
      ))}
      {part.never ? <Text style={[styles.never, { color: colorOf(part.never) }]}>{t("bet.never", { r: readingName(t, part.never) })}</Text> : null}
      {part.skip ? (
        <Text style={styles.gloss}>
          {t("bet.skip", { list: Object.entries(part.skip).map(([id, n]) => `${readingName(t, id)} ${num(n, lang)}`).join(", ") })}
        </Text>
      ) : null}
      {part.note ? <Text style={styles.note}>{plain(pick(part.note, lang))}</Text> : null}
      {showRefs && part.refNote ? <Text style={styles.note}>{pick(part.refNote, lang)}</Text> : null}
    </View>
  );
}

const likeIds = (like) => (like ? [].concat(like) : []);

function LikeLink({ id, t }) {
  const ty = typeById(id);
  if (!ty) return null;
  return (
    <Pressable onPress={() => goType(id)} accessibilityRole="link" style={({ hovered }) => [styles.like, hovered && styles.hover]}>
      <Text style={styles.likeText}>{t("bet.like", { name: ty.name })}</Text>
      <Icon name="chevron-forward" size={16} color={colors.primaryDark} />
    </Pressable>
  );
}

function Example({ ex, n, type, poem }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const plain = usePlainRefs();
  const [sel, setSel] = useState(null); // [row, col] of the tapped grid cell
  const row = sel ? ex.grid[sel[0]] : null;
  const rule = sel ? ruleFor(type, sel[1], row) : null;
  const cell = sel ? row[sel[1]] : null;
  return (
    <Card style={styles.card}>
      <View style={styles.wrap}>
        <Text style={styles.cardTitle}>{t("bet.example", { n: num(n, lang) })}</Text>
        {ex.author ? <Text style={styles.by}>{t("bet.by", { name: ex.author })}</Text> : null}
      </View>
      {ex.grid ? (
        <>
          <Text style={styles.gloss}>{t("bet.tapWord")}</Text>
          {ex.grid.map((r, ri) => (
            <View key={ri} style={styles.gridRow}>
              {r.map(([word, reading, letters], ci) => {
                const on = sel && sel[0] === ri && sel[1] === ci;
                return (
                  <Pressable
                    key={ci}
                    onPress={() => setSel(on ? null : [ri, ci])}
                    accessibilityRole="button"
                    accessibilityState={{ selected: !!on }}
                    style={({ hovered }) => [styles.cell, { borderColor: on ? colorOf(reading) : colors.border }, on && styles.cellOn, hovered && styles.hover]}
                  >
                    <LastLetter text={word} mark={ci === r.length - 1} style={styles.cellWord} />
                    <Text style={[styles.cellReading, { color: colorOf(reading) }]}>{readingName(t, reading)}</Text>
                    <Text style={styles.cellLetters}>{t("bet.letters", { n: num(letters, lang) })}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
          {cell ? (
            <View style={styles.detail}>
              <Text style={styles.detailWord}>{cell[0]}</Text>
              <View style={styles.wrap}>
                <ReadingChip id={cell[1]} />
                <Fact>{t("bet.letters", { n: num(cell[2], lang) })}</Fact>
              </View>
              {rule.part ? <Text style={styles.partName}>{partName(t, rule.part.name)}</Text> : null}
              {rule.range ? (
                <Text style={styles.body}>
                  {`${rule.range.r.map((id) => readingName(t, id)).join(" · ")} · ${rangeText(rule.range, t, lang)}`}
                  {rule.fits ? `  ✓ ${t("bet.fits")}` : ""}
                </Text>
              ) : null}
            </View>
          ) : null}
        </>
      ) : (
        <View style={styles.lines}>
          {(ex.lines || []).map((line, i) => (
            <LastLetter key={i} text={line} mark style={styles.line} />
          ))}
        </View>
      )}
      <Text style={styles.body}>{t("bet.rhyme", { l: ex.bet })}</Text>
      <View style={styles.box}>
        <View style={styles.wrap}>
          <Text style={styles.kicker}>{t("bet.translation")}</Text>
          {lang !== "am" ? (
            <View style={styles.draft}>
              <Text style={styles.draftText}>{t("bet.draft")}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.body}>{plain(pick(ex.tr, lang))}</Text>
      </View>
      <View style={styles.box}>
        <Text style={styles.kicker}>{t("bet.sem")}</Text>
        <Text style={styles.body}>{plain(pick(ex.sem, lang))}</Text>
      </View>
      <View style={styles.box}>
        <Text style={styles.kicker}>{t("bet.werq")}</Text>
        <Text style={styles.body}>{plain(pick(ex.werq, lang))}</Text>
      </View>
      {ex.note ? <Text style={styles.note}>{plain(pick(ex.note, lang))}</Text> : null}
      {verseOf(ex) ? (
        <Pressable onPress={() => router.push({ pathname: "/read", params: { v: verseOf(ex).id } })} accessibilityRole="link" style={({ hovered }) => [styles.like, hovered && styles.hover]}>
          <Text style={styles.likeText}>{t("read.open")}</Text>
          <Icon name="chevron-forward" size={16} color={colors.primaryDark} />
        </Pressable>
      ) : null}
      {poem ? (
        <Pressable onPress={() => router.navigate({ pathname: "/blog/[id]", params: { id: String(poem.id) } })} accessibilityRole="link" style={({ hovered }) => [styles.like, hovered && styles.hover]}>
          <Text style={styles.likeText}>{t("bet.readPoem", { title: poem.title })}</Text>
          <Icon name="chevron-forward" size={16} color={colors.primaryDark} />
        </Pressable>
      ) : null}
    </Card>
  );
}

function Exercise({ ex }) {
  const t = useT();
  const [picked, setPicked] = useState(null);
  return (
    <Card style={styles.card}>
      <Text style={styles.cardTitle}>{t("bet.exercise")}</Text>
      <View style={styles.lines}>
        {ex.lines.map((line, i) => (
          <Text key={i} style={styles.line}>{line}</Text>
        ))}
      </View>
      <Text style={styles.body}>{t("bet.exerciseQ")}</Text>
      <View style={styles.wrap}>
        {ex.choices.map((c) => (
          <Pressable
            key={c}
            onPress={() => setPicked(c)}
            accessibilityRole="button"
            style={({ hovered }) => [styles.choice, picked === c && (c === ex.answer ? styles.choiceRight : styles.choiceWrong), hovered && styles.hover]}
          >
            <Text style={styles.choiceText}>{c}</Text>
          </Pressable>
        ))}
      </View>
      {picked ? <Text style={[styles.body, { color: picked === ex.answer ? colors.success : colors.danger }]}>{t(picked === ex.answer ? "bet.right" : "bet.tryAgain")}</Text> : null}
    </Card>
  );
}

function TypeView({ type }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const plain = usePlainRefs();
  const poems = useElderPoems(!!type.examples?.length);
  const introduced = new Set();
  const first = (name) => (introduced.has(name) ? false : !!introduced.add(name));
  return (
    <>
      <Pressable onPress={goIndex} accessibilityRole="button" style={({ hovered }) => [styles.back, hovered && styles.hover]}>
        <Icon name="chevron-back" size={18} color={colors.primaryDark} />
        <Text style={styles.backText}>{t("bet.back")}</Text>
      </Pressable>
      <View style={styles.head}>
        <Text style={styles.title}>{type.name}</Text>
        <View style={styles.wrap}>
          <Fact>{t("bet.units", { n: num(type.units, lang) })}</Fact>
          {type.zema ? <Fact>{t("bet.zema", { z: type.zema })}</Fact> : null}
          <Fact>{t(type.harag ? "bet.harag.yes" : "bet.harag.no")}</Fact>
        </View>
        <Text style={styles.intro}>{plain(pick(type.summary, lang))}</Text>
        <View style={styles.wrap}>
          <Text style={styles.gloss}>{t("bet.uses")}</Text>
          {blocksFor(type).map((b) => (
            <View key={b.id} style={styles.partChip}>
              <Text style={styles.partChipText}>{b.name}</Text>
            </View>
          ))}
        </View>
      </View>

      <ReviewList items={BET.review?.items.filter((q) => q.types.includes(type.id))} titleKey="bet.reviewType" />

      {type.why ? (
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>{t("bet.why", { n: num(type.units, lang) })}</Text>
          <Text style={styles.body}>{plain(pick(type.why, lang))}</Text>
        </Card>
      ) : null}
      {type.notes ? <Text style={styles.note}>{plain(pick(type.notes, lang))}</Text> : null}

      {COURSES.some((c) => c.form === type.id) ? (
        <Pressable onPress={() => router.push({ pathname: "/learn", params: { l: COURSES.find((c) => c.form === type.id).lessons[0].id } })} accessibilityRole="link" style={({ hovered }) => [styles.like, hovered && styles.hover]}>
          <Text style={styles.likeText}>{t("learn.fromForm")}</Text>
          <Icon name="chevron-forward" size={16} color={colors.primaryDark} />
        </Pressable>
      ) : null}

      <Heading>{t("bet.howBuilt")}</Heading>
      <Scale />
      {(type.units_layout || []).map((u, i) => (
        <Card key={i} style={styles.card}>
          <Text style={styles.cardTitle}>
            {u.unit === "all" ? t("bet.allUnits") : t("bet.unit", { n: num(u.unit, lang) })}
            {u.name ? `  ${u.name}` : ""}
          </Text>
          {likeIds(u.like).map((id) => (
            <LikeLink key={id} id={id} t={t} />
          ))}
          {u.note ? <Text style={styles.note}>{plain(pick(u.note, lang))}</Text> : null}
          {(u.parts || []).map((p, pi) => (
            <PartRow key={pi} part={p} t={t} lang={lang} introduce={first(p.name)} />
          ))}
        </Card>
      ))}

      {(type.examples || []).map((ex, i) => (
        <Example key={`${type.id}-${i}`} ex={ex} n={i + 1} type={type} poem={poemForExample(poems, ex)} />
      ))}
      {type.exercise ? <Exercise ex={type.exercise} /> : null}
      <BookRef>
        <Text style={styles.sources}>{t("bet.source", { pages: pagesLabel(typePages(type), lang) })}</Text>
      </BookRef>
    </>
  );
}

export default function Bet() {
  const { t: rawParam } = useLocalSearchParams();
  // the first draw matches the pre-built page (the list), then the linked form opens
  const typeParam = useMounted() ? rawParam : undefined;
  const type = typeById(Array.isArray(typeParam) ? typeParam[0] : typeParam);
  const open = type?.ready ? type : null;
  // keyed by the form, so each one opens at its top
  return (
    <ScreenContainer key={open?.id || "index"} scroll contentContainerStyle={styles.page}>
      {open ? <TypeView type={open} /> : <Index />}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg, paddingBottom: spacing.xl * 2, maxWidth: 760, width: "100%", alignSelf: "center" },
  title: { ...typography.h1Ethiopic, fontSize: 32, lineHeight: 44, color: colors.rubric },
  intro: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 26, color: colors.textSecondary },
  head: { gap: spacing.sm },
  sectionTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 32, color: colors.rubric },
  card: { gap: spacing.md },
  pressCard: { borderRadius: radii.lg },
  cardTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 19, lineHeight: 28, color: colors.primaryDark },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  body: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  gloss: { ...typography.caption, color: colors.textSecondary },
  family: { ...typography.label, color: colors.primaryDark, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 },
  note: { ...typography.caption, color: colors.textSecondary, fontStyle: "italic", lineHeight: 20 },
  kicker: { ...typography.label, fontSize: 12, letterSpacing: 0.6, color: colors.textSecondary, textTransform: "uppercase" },
  review: { borderColor: colors.rubric, borderWidth: 1, gap: spacing.sm },
  reviewKicker: { ...typography.label, color: colors.rubric },
  reviewItem: { gap: 2, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  flex: { flex: 1, minWidth: 0, gap: 6 },
  hover: { backgroundColor: colors.surfaceMuted },
  dim: { opacity: 0.55 },
  chip: { borderWidth: 1.5, borderRadius: radii.pill, paddingVertical: 3, paddingHorizontal: 10, backgroundColor: colors.surface },
  chipText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 21 },
  fact: { borderRadius: radii.pill, paddingVertical: 3, paddingHorizontal: 10, backgroundColor: colors.primaryLight },
  factText: { ...typography.label, color: colors.primaryDark },
  partChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, paddingVertical: 4, paddingHorizontal: 10, backgroundColor: colors.surfaceMuted },
  partChipText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textPrimary },
  readings: { gap: spacing.md },
  readingCard: { gap: spacing.sm },
  examples: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 27, color: colors.rubric },
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, backgroundColor: colors.surface, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 56, paddingVertical: 12, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  rowLast: { borderBottomWidth: 0 },
  rowTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 27, color: colors.rubric },
  back: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", minHeight: 44, paddingHorizontal: 8, marginLeft: -8, borderRadius: radii.md },
  backText: { ...typography.label, color: colors.primaryDark },
  like: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", minHeight: 44, paddingHorizontal: 8, borderRadius: radii.md },
  likeText: { ...typography.label, color: colors.primaryDark, textDecorationLine: "underline" },
  part: { gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  partName: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 25, color: colors.textPrimary },
  range: { gap: 6 },
  never: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 21 },
  track: { flexDirection: "row", gap: 3 },
  seg: { flex: 1, minWidth: 0, height: 14, borderRadius: 3, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.borderMuted },
  scaleNo: { flex: 1, minWidth: 0, textAlign: "center", ...typography.caption, color: colors.textSecondary },
  by: { ...typography.caption, color: colors.textSecondary },
  gridRow: { flexDirection: "row", gap: 6 },
  cell: { flex: 1, minWidth: 0, minHeight: 72, alignItems: "center", justifyContent: "center", gap: 2, paddingVertical: 8, paddingHorizontal: 4, borderWidth: 1.5, borderRadius: radii.md, backgroundColor: colors.surface },
  cellOn: { backgroundColor: colors.surfaceMuted },
  cellWord: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 26, color: colors.textPrimary, textAlign: "center" },
  cellReading: { fontFamily: fontFamily.ethiopicBold, fontSize: 12, lineHeight: 17 },
  cellLetters: { ...typography.caption, fontSize: 11, color: colors.textSecondary },
  mark: { color: colors.rubric },
  detail: { gap: spacing.sm, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  detailWord: { fontFamily: fontFamily.ethiopicBold, fontSize: 24, lineHeight: 34, color: colors.textPrimary },
  lines: { gap: 4, paddingLeft: spacing.md, borderLeftWidth: 3, borderLeftColor: colors.primary },
  line: { fontFamily: fontFamily.ethiopicBold, fontSize: 19, lineHeight: 30, color: colors.textPrimary },
  box: { gap: 4, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surfaceMuted },
  draft: { borderRadius: radii.pill, paddingVertical: 2, paddingHorizontal: 8, backgroundColor: colors.warning },
  draftText: { ...typography.caption, color: colors.warningText },
  choice: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface },
  choiceRight: { borderColor: colors.success, backgroundColor: colors.successLight },
  choiceWrong: { borderColor: colors.danger, backgroundColor: colors.dangerLight },
  choiceText: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.textPrimary },
  sources: { ...typography.caption, color: colors.textSecondary, fontStyle: "italic", lineHeight: 20 },
});
