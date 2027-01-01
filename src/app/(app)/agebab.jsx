import { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { BookRef, useHeadingRefs, usePlainRefs, useShowRefs } from "../../components/BookRef";
import { useMounted } from "../../hooks/useMounted";
import { Button, Card, Icon, ScreenContainer, Tabs } from "../../components/ui";
import { MistakesList } from "../../components/agebab/MistakesList";
import { Quiz } from "../../components/agebab/Quiz";
import { Sheet } from "../../components/ui/Sheet";
import { BoneCard } from "../../components/ui/Skeleton";
import AGEBAB from "../../data/agebab.json";
import { useAgebabProgress } from "../../hooks/useAgebabProgress";
import { recordActivity } from "../../hooks/useActivity";
import { allQuestions, buildQuiz, buildReview, MIN_QUESTIONS } from "../../lib/agebabQuiz";
import { toGeez } from "../../lib/geezNumerals";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { useAuth } from "../../context/AuthContext";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";

// አገባብ: the book ቅኔ አገባብ ና ተገብሮ ና ገቢር (data/grammar/agebab), taught lesson by lesson in its
// own order. Each lesson quotes the book, explains each rule in the app's language and reads the
// book's examples word by word, its raised labels over the words. Built by
// scripts/make-agebab-data.mjs: the outline and the glossary come with the app, each lesson is a
// file in public/agebab fetched when it is opened. ?l=<lesson> opens a lesson.
// On trial behind ?lab=1 until Samuel has approved the sample lessons.

const LESSONS = AGEBAB.outline.flatMap((part) => part.lessons);
const READY = LESSONS.filter((l) => l.ready);
const TERMS = Object.fromEntries(AGEBAB.terms.map((t) => [t.id, t]));

// a value in the app's language: {en, ti, am} or a string that is the same in all three
const pick = (value, lang) => (typeof value === "string" ? value : (value && (value[lang] || value.en)) || "");
// numbers as the learner reads them: ፯ in ትግርኛ and አማርኛ, 7 in English
const num = (n, lang) => (lang === "en" ? String(n) : toGeez(n));
function pagesLabel(pages, lang) {
  const list = [...new Set(pages)].sort((a, b) => a - b);
  const run = list.length > 1 && list[list.length - 1] - list[0] === list.length - 1;
  return run ? `${num(list[0], lang)}–${num(list[list.length - 1], lang)}` : list.map((p) => num(p, lang)).join(", ");
}

// a part's pages are stored as [first, last]
const spanLabel = ([a, b], lang) => (a === b ? num(a, lang) : `${num(a, lang)}–${num(b, lang)}`);

// the web reads a lesson from its own site, the app from the website
const SITE = Platform.OS === "web" ? "" : process.env.EXPO_PUBLIC_SITE_URL || "https://bete-qinie.vercel.app";
const lessonFiles = new Map(); // id -> the lesson, once loaded

// a lesson file, from the cache or the site
function loadLesson(meta) {
  if (lessonFiles.has(meta.id)) return Promise.resolve(lessonFiles.get(meta.id));
  return fetch(`${SITE}/agebab/${meta.id}.json?v=${meta.v}`)
    .then((res) => {
      if (!res.ok) throw new Error(`${res.status}`);
      return res.json();
    })
    .then((data) => {
      lessonFiles.set(meta.id, data);
      return data;
    });
}

// one of the book's examples as the quiz draws it: the words (with or without their labels), the
// highlighted word, the book's Amharic and the English (unless `bare`)
function quizExample(item, { labels, highlight, askAt, bare }) {
  return <Example item={{ ...item, page: undefined, lead: undefined }} labels={labels} onWord={() => {}} blockPage={undefined} highlight={highlight} askAt={askAt} bare={bare} />;
}

function useLesson(meta) {
  const [state, setState] = useState({});
  const [attempt, setAttempt] = useState(0);
  const id = meta.id;
  useEffect(() => {
    if (lessonFiles.has(id)) return undefined;
    let live = true;
    setState({ id, loading: true });
    fetch(`${SITE}/agebab/${id}.json?v=${meta.v}`)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.json();
      })
      .then((data) => {
        lessonFiles.set(id, data);
        if (live) setState({ id });
      })
      .catch(() => live && setState({ id, error: true }));
    return () => {
      live = false;
    };
  }, [id, meta.v, attempt]);
  if (lessonFiles.has(id)) return { data: lessonFiles.get(id) };
  return { ...(state.id === id ? state : { loading: true }), retry: () => setAttempt((a) => a + 1) };
}

// ---- the list of lessons, part by part
function LessonList({ onOpen, best }) {
  const t = useT();
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  return AGEBAB.outline.map((part) => (
    <View key={part.id} style={styles.part}>
      <View style={styles.partHead}>
        <Text style={styles.partName}>{plain(pick(part.name, lang))}</Text>
        <BookRef><Text style={styles.gloss}>{t("agebab.pages", { pages: spanLabel(part.pages, lang) })}</Text></BookRef>
      </View>
      <View style={styles.list}>
        {part.lessons.map((l, i) => {
          const last = i === part.lessons.length - 1;
          const body = (
            <>
              <Text style={[styles.lessonNo, !l.ready && styles.dim]}>{num(l.n, lang)}</Text>
              <View style={styles.rowBody}>
                <Text style={[styles.rowTitle, !l.ready && styles.dim]}>{l.title}</Text>
                <Text style={styles.gloss}>{l.ready ? pick(l.name, lang) : t("agebab.coming")}</Text>
              </View>
              {best[l.id] ? (
                <View style={styles.bestBadge}>
                  <Icon name="checkmark" size={14} color={colors.success} />
                  <Text style={styles.bestText}>{t("agebab.quiz.best", { s: num(best[l.id].score, lang), n: num(best[l.id].total, lang) })}</Text>
                </View>
              ) : null}
              <BookRef><Text style={styles.gloss}>{`${l.source ? `${bookName(l.source, t)} · ` : ""}${t("agebab.pages", { pages: pagesLabel(l.pages, lang) })}`}</Text></BookRef>
              {l.ready ? <Icon name="chevron-forward" size={18} color={colors.textSecondary} /> : null}
            </>
          );
          return l.ready ? (
            <Pressable key={l.id} onPress={() => onOpen(l.id)} accessibilityRole="button"
              style={({ hovered, pressed }) => [styles.row, last && styles.rowLast, (hovered || pressed) && styles.rowHover]}>
              {body}
            </Pressable>
          ) : (
            <View key={l.id} style={[styles.row, last && styles.rowLast]}>{body}</View>
          );
        })}
      </View>
    </View>
  ));
}

// ---- the glossary: every term and label the book uses
function TermList() {
  const t = useT();
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  return AGEBAB.groups.map((group) => (
    <View key={group.id} style={styles.part}>
      <Text style={styles.partName}>{pick(group, lang)}</Text>
      <View style={styles.list}>
        {AGEBAB.terms.filter((term) => term.group === group.id).map((term, i, all) => (
          <View key={term.id} style={[styles.termRow, i === all.length - 1 && styles.rowLast]}>
            <View style={styles.termHead}>
              <Text style={styles.termName}>{term.name}</Text>
              {term.labels?.length ? <Text style={styles.termLabels}>{term.labels.filter((l) => l !== term.name).join(" · ")}</Text> : null}
            </View>
            <Text style={styles.body}>{plain(pick(term, lang))}</Text>
            <View style={styles.termFoot}>
              {term.pages?.length ? <BookRef><Text style={styles.gloss}>{t("agebab.pages", { pages: pagesLabel(term.pages, lang) })}</Text></BookRef> : null}
              {term.unsure ? <Text style={styles.note}>{t("agebab.unsure")}</Text> : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  ));
}

// ---- a lesson
function Paragraphs({ text, style }) {
  return text.split(/\n\n+/).map((p, i) => <Text key={i} style={style || styles.body}>{p}</Text>);
}

// which book a quote or example comes from: the lesson's own book, or another that enriches it
const bookName = (source, t) => (source && source !== "agebab" ? t(`agebab.src.${source}`) : t("agebab.theBook"));

function BookQuote({ block }) {
  const t = useT();
  const { lang } = useAppLanguage();
  return (
    <View style={styles.quote}>
      <Text style={styles.quoteText}>{block.text}</Text>
      <BookRef><Text style={styles.gloss}>{`${bookName(block.source, t)} · ${t("agebab.pages", { pages: pagesLabel([block.page], lang) })}`}</Text></BookRef>
    </View>
  );
}

function Table({ block }) {
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  const narrow = (i) => pick(block.columns[i], lang) === "";
  const cell = (value, i, head) => (
    <Text key={i} style={[styles.cell, narrow(i) && styles.cellNarrow, head ? styles.cellHead : typeof value === "string" ? styles.cellGeez : styles.cellText]}>
      {plain(pick(value, lang))}
    </Text>
  );
  return (
    <View style={styles.table}>
      <View style={[styles.tableRow, styles.tableHead]}>{block.columns.map((c, i) => cell(c, i, true))}</View>
      {block.rows.map((row, r) => (
        <View key={r} style={[styles.tableRow, r === block.rows.length - 1 && styles.rowLast]}>{row.map((c, i) => cell(c, i, false))}</View>
      ))}
    </View>
  );
}

// the Labels switch only where some example carries the book's raised labels
const hasLabels = (lesson) =>
  (lesson.sections || []).some((s) => s.blocks.some((b) => b.type === "examples" && b.items.some((it) => (it.words || []).some((w) => w.label))));

// one of the book's examples: its words with their labels over them, the book's Amharic, the English
function Example({ item, labels, onWord, blockPage, highlight, askAt, bare }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const showRefs = useShowRefs();
  const plain = usePlainRefs();
  return (
    <View style={styles.example}>
      {item.lead || (showRefs && (item.page !== blockPage || item.source)) ? (
        <View style={styles.exampleHead}>
          {item.lead ? <Text style={styles.lead}>{item.lead.replace(/[=፣\s]+$/, "")}</Text> : null}
          {!showRefs ? null : item.source ? <Text style={styles.gloss}>{`${bookName(item.source, t)} · ${t("agebab.pages", { pages: pagesLabel([item.page], lang) })}`}</Text>
            : item.page !== blockPage ? <Text style={styles.gloss}>{t("agebab.pages", { pages: pagesLabel([item.page], lang) })}</Text> : null}
        </View>
      ) : null}
      <View style={styles.line}>
        {item.words.map((w, k) => (
          <Pressable key={k} onPress={() => onWord(w)} accessibilityRole="button" accessibilityLabel={w.label ? `${w.w} · ${w.label}` : w.w}
            style={({ hovered, pressed }) => [styles.wordStack, k === highlight && styles.wordPicked, (hovered || pressed) && styles.wordHover]}>
            <Text style={[styles.label, !labels && k !== askAt && styles.labelHidden]}>{k === askAt ? "?" : w.label || " "}</Text>
            <Text style={styles.word}>{w.w}</Text>
          </Pressable>
        ))}
      </View>
      {item.am && !bare ? <Text style={styles.am}>{`/${item.am}/`}</Text> : null}
      {item.ti_book && !bare ? <Text style={styles.am}>{`/${item.ti_book}/`}</Text> : null}
      {bare ? null : <Text style={styles.en}>{plain(item.en)}</Text>}
      {item.issue && showRefs ? <Text style={styles.note}>{t("agebab.copyQuestion", { id: item.issue })}</Text> : null}
    </View>
  );
}

function Note({ block }) {
  const t = useT();
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  const { isAdmin } = useAuth();
  const showRefs = useShowRefs();
  // my open questions (what I'm not sure of) show only to admins, who review the page;
  // "ask your teacher" notes are for every learner (Samuel, Dec 24 2026)
  if (block.question && !isAdmin) return null;
  const kicker = block.ask ? t("agebab.askTeacher") : block.mine && showRefs ? t("agebab.notInBook") : block.question ? t("agebab.question", { id: block.question }) : null;
  return (
    <View style={[styles.noteBox, (block.question || block.ask) && styles.noteQuestion]}>
      {kicker ? <Text style={styles.noteKicker}>{kicker}</Text> : null}
      <Text style={styles.noteText}>{plain(pick(block, lang))}</Text>
    </View>
  );
}

// the lesson's open questions for review, for admins only
function ReviewQuestions({ questions }) {
  const t = useT();
  const { isAdmin } = useAuth();
  if (!isAdmin || !questions?.length) return null;
  return (
    <Card style={styles.card}>
      <Text style={styles.noteKicker}>{t("agebab.reviewQuestions", { n: questions.length })}</Text>
      {questions.map((q, i) => (
        <Text key={i} style={[styles.noteText, { marginTop: 6 }]}>{`• ${typeof q === "string" ? q : q.en || JSON.stringify(q)}`}</Text>
      ))}
    </Card>
  );
}

function Block({ block, labels, onWord }) {
  const { lang } = useAppLanguage();
  const plain = usePlainRefs();
  const showRefs = useShowRefs();
  // "refs": true marks what is about the books themselves (misprints, one book against another)
  if (block.refs && !showRefs) return null;
  switch (block.type) {
    case "book":
      return <BookQuote block={block} />;
    case "text":
      return <Paragraphs text={plain(pick(block, lang))} />;
    case "table":
      return <Table block={block} />;
    case "note":
      return <Note block={block} />;
    case "examples":
      return block.items.map((item, i) => <Example key={i} item={item} labels={labels} onWord={onWord} blockPage={block.page} />);
    default:
      return null;
  }
}

// what a word's label says, part by part, in the app's language
function LabelPart({ part }) {
  const t = useT();
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  if (part.m) {
    return (
      <View style={styles.partRow}>
        <Text style={styles.partTerm}>{`‘${part.m}’`}</Text>
        <Text style={styles.body}>{t("agebab.meaning", { m: part.m })}</Text>
      </View>
    );
  }
  const term = TERMS[part.t];
  if (!term) {
    return (
      <View style={styles.partRow}>
        <Text style={styles.body}>{t("agebab.ofOnly", { word: part.of || TERMS[part.ofTerm]?.name || "" })}</Text>
      </View>
    );
  }
  const whose = part.of
    ? t("agebab.of", { word: part.of })
    : part.ofTerm
      ? t("agebab.of", { word: TERMS[part.ofTerm]?.name || "" })
      : part.p
        ? t(part.t === "wetabet" ? "agebab.comesOut" : "agebab.fallsOn", { p: part.p })
        : null;
  return (
    <View style={styles.partRow}>
      <View style={styles.termHead}>
        <Text style={styles.partTerm}>{term.name}</Text>
        {whose ? <Text style={styles.partWhose}>{whose}</Text> : null}
      </View>
      <Text style={styles.body}>{plain(pick(term, lang))}</Text>
      {term.unsure ? <Text style={styles.note}>{t("agebab.unsure")}</Text> : null}
    </View>
  );
}

function WordSheet({ word, open, onClose }) {
  const t = useT();
  return (
    <Sheet visible={open} onClose={onClose} label={word?.w || ""}>
      {word ? (
        <View style={styles.sheetBody}>
          <View style={styles.sheetHead}>
            <Text style={styles.sheetWord}>{word.w}</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("common.close")} style={styles.sheetClose}>
              <Icon name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          {word.label ? (
            <View style={styles.block}>
              <Text style={styles.kicker}>{t("agebab.label")}</Text>
              <Text style={styles.sheetLabel}>{word.label}</Text>
            </View>
          ) : (
            <Text style={styles.note}>{t("agebab.noLabel")}</Text>
          )}
          {(word.parts || []).map((p, i) => <LabelPart key={i} part={p} />)}
        </View>
      ) : null}
    </Sheet>
  );
}

// the lesson's pages, line for line as the book prints them
function Printed({ pages }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [open, setOpen] = useState(false);
  return (
    <Card style={styles.card}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.foldHead}>
        <View style={styles.rowBody}>
          <Text style={styles.sectionName}>{t("agebab.asPrinted")}</Text>
          <Text style={styles.gloss}>{t("agebab.asPrintedNote")}</Text>
        </View>
        <Text style={styles.foldAction}>{t(open ? "agebab.hide" : "agebab.show")}</Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={18} color={colors.primaryDark} />
      </Pressable>
      {open
        ? pages.map((pg) => (
            <View key={pg.page} style={styles.printedPage}>
              <BookRef><Text style={styles.kicker}>{t("agebab.pages", { pages: pagesLabel([pg.page], lang) })}</Text></BookRef>
              {pg.lines.map((line, i) => (
                <Text key={i} style={styles.printedLine}>
                  {line.map((r, k) => (
                    <Text key={k} style={[r.b && styles.bold, r.u && styles.underline, r.c && { color: r.c }, r.s && styles.sup]}>{r.t}</Text>
                  ))}
                </Text>
              ))}
            </View>
          ))
        : null}
    </Card>
  );
}

function LessonView({ meta, onOpen, onBack, progress }) {
  const t = useT();
  const heading = useHeadingRefs();
  const showRefs = useShowRefs();
  const plain = usePlainRefs();
  const { lang } = useAppLanguage();
  const lesson = useLesson(meta);
  useEffect(() => recordActivity("lesson"), [meta.id]); // a lesson opened is a day at work (home page)
  const [labels, setLabels] = useState(true);
  const [word, setWord] = useState(null);
  const [open, setOpen] = useState(false);
  const [quiz, setQuiz] = useState(null); // { questions, review } while the quiz is open
  // a lesson gets a quiz when it can make at least 4 questions
  const canQuiz = useMemo(() => (lesson.data ? Object.values(allQuestions(lesson.data, AGEBAB)).flat().length >= MIN_QUESTIONS : false), [lesson.data]);
  const startQuiz = () => setQuiz({ questions: buildQuiz(lesson.data, AGEBAB, { n: 10 }), review: false });
  const startReview = () => {
    const mine = progress.mistakes.filter((m) => m.lesson === meta.id);
    setQuiz({ questions: buildReview(mine, { [meta.id]: lesson.data }, AGEBAB), review: true });
  };
  const at = READY.findIndex((l) => l.id === meta.id);
  const prev = READY[at - 1];
  const next = READY[at + 1];
  const showWord = (w) => {
    setWord(w);
    setOpen(true);
  };
  return (
    <>
      <Pressable onPress={onBack} accessibilityRole="button" style={({ hovered }) => [styles.back, hovered && styles.rowHover]}>
        <Icon name="chevron-back" size={18} color={colors.primaryDark} />
        <Text style={styles.backText}>{t("agebab.allLessons")}</Text>
      </Pressable>
      <View style={styles.lessonHead}>
        <Text style={styles.kicker}>{[t("agebab.lesson", { n: num(meta.n, lang) }), showRefs && meta.source ? bookName(meta.source, t) : null, showRefs ? t("agebab.pages", { pages: pagesLabel(meta.pages, lang) }) : null].filter(Boolean).join(" · ")}</Text>
        <Text style={styles.lessonTitle}>{meta.title}</Text>
        <Text style={styles.lessonName}>{pick(meta.name, lang)}</Text>
      </View>
      {quiz ? (
        <Quiz key={quiz.review ? "review" : "quiz"} questions={quiz.questions} review={quiz.review} renderExample={quizExample} progress={progress}
          lessonId={meta.id} onBack={() => setQuiz(null)} onLesson={() => setQuiz(null)} onReview={startReview} />
      ) : null}
      {quiz ? null : lesson.loading ? <BoneCard lines={6} /> : null}
      {!quiz && lesson.error ? (
        <Card style={styles.card}>
          <Text style={styles.body}>{t("agebab.loadError")}</Text>
          <Pressable onPress={lesson.retry} accessibilityRole="button" style={({ hovered }) => [styles.pill, hovered && styles.rowHover]}>
            <Text style={styles.pillText}>{t("agebab.retry")}</Text>
          </Pressable>
        </Card>
      ) : null}
      {lesson.data && !quiz ? (
        <>
          <Card style={[styles.card, styles.short]}>
            <Text style={styles.kicker}>{t("agebab.inShort")}</Text>
            <Text style={styles.body}>{plain(pick(lesson.data.summary, lang))}</Text>
          </Card>
          {hasLabels(lesson.data) ? <View style={styles.labelsBar}>
            <Pressable onPress={() => setLabels((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: labels }}
              style={({ hovered }) => [styles.pill, labels && styles.pillOn, hovered && styles.rowHover]}>
              <Icon name={labels ? "checkmark" : "eye"} size={16} color={colors.primaryDark} />
              <Text style={styles.pillText}>{t("agebab.showLabels")}</Text>
            </Pressable>
            <Text style={[styles.gloss, styles.flex]}>{t("agebab.labelsHint")}</Text>
          </View> : null}
          {lesson.data.sections.filter((s) => showRefs || !s.refs).map((s) => (
            <Card key={s.id} style={styles.card}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>{heading(s.title)}</Text>
                <Text style={styles.sectionName}>{heading(pick(s.name, lang))}</Text>
                {s.source ? <BookRef><Text style={styles.gloss}>{t("agebab.fromBook", { book: bookName(s.source, t) })}</Text></BookRef> : null}
              </View>
              {s.blocks.map((b, i) => <Block key={i} block={b} labels={labels} onWord={showWord} />)}
            </Card>
          ))}
          <ReviewQuestions questions={lesson.data.questions} />
          <BookRef><Printed pages={lesson.data.printed} /></BookRef>
          {canQuiz ? (
            <Card style={[styles.card, styles.quizCta]}>
              <Text style={styles.sectionName}>{t("agebab.quiz.startHint")}</Text>
              <Button onPress={startQuiz}>{t("agebab.quiz.start")}</Button>
            </Card>
          ) : null}
        </>
      ) : null}
      {quiz ? null : <View style={styles.prevNext}>
        {prev ? (
          <Pressable onPress={() => onOpen(prev.id)} accessibilityRole="button" style={({ hovered }) => [styles.step, hovered && styles.rowHover]}>
            <Icon name="chevron-back" size={18} color={colors.primaryDark} />
            <View style={styles.rowBody}>
              <Text style={styles.gloss}>{t("agebab.prev")}</Text>
              <Text style={styles.stepTitle}>{prev.title}</Text>
            </View>
          </Pressable>
        ) : <View style={styles.flex} />}
        {next ? (
          <Pressable onPress={() => onOpen(next.id)} accessibilityRole="button" style={({ hovered }) => [styles.step, styles.stepNext, hovered && styles.rowHover]}>
            <View style={[styles.rowBody, styles.alignEnd]}>
              <Text style={styles.gloss}>{t("agebab.next")}</Text>
              <Text style={styles.stepTitle}>{next.title}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={colors.primaryDark} />
          </Pressable>
        ) : <View style={styles.flex} />}
      </View>}
      <WordSheet word={word} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default function Agebab() {
  const t = useT();
  const { l: rawLesson, tab: tabParam } = useLocalSearchParams();
  // the first draw matches the pre-built page (the list), then the linked lesson opens
  const lessonParam = useMounted() ? rawLesson : undefined;
  const [tab, setTab] = useState(["terms", "mistakes"].includes(tabParam) ? tabParam : "lessons");
  const progress = useAgebabProgress();
  const showRefs = useShowRefs();
  const [review, setReview] = useState(null); // questions of a review run from the Mistakes tab
  const [rebuilt, setRebuilt] = useState({ loading: true, items: [] }); // the missed questions, as they were asked
  const meta = READY.find((l) => l.id === lessonParam);
  const open = (id) => router.setParams({ l: id });
  const back = () => router.setParams({ l: undefined });

  // the missed questions rebuilt from their lessons, for the Mistakes tab
  const missedKey = progress.mistakes.map((m) => m.id).join("|");
  useEffect(() => {
    if (!progress.loaded) return undefined;
    let live = true;
    const ids = [...new Set(progress.mistakes.map((m) => m.lesson))];
    Promise.all(ids.map((id) => loadLesson(READY.find((l) => l.id === id) || { id }).catch(() => null))).then((files) => {
      if (!live) return;
      const byId = Object.fromEntries(ids.map((id, i) => [id, files[i]]).filter(([, f]) => f));
      setRebuilt({ loading: false, items: buildReview(progress.mistakes, byId, AGEBAB) });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress.loaded, missedKey]);

  // keyed by the lesson, so a lesson opens at its top
  return (
    <ScreenContainer key={meta?.id || "list"} scroll contentContainerStyle={styles.page}>
      {meta ? (
        <LessonView meta={meta} onOpen={open} onBack={back} progress={progress} />
      ) : review ? (
        <Quiz review questions={review} renderExample={quizExample} progress={progress} onBack={() => setReview(null)} onReview={() => setReview(buildReview(progress.mistakes, Object.fromEntries(READY.filter((l) => lessonFiles.has(l.id)).map((l) => [l.id, lessonFiles.get(l.id)])), AGEBAB))} />
      ) : (
        <>
          <Text style={styles.intro}>{t(showRefs ? "agebab.intro" : "agebab.intro.plain")}</Text>
          <Tabs center tabs={[{ key: "lessons", label: t("agebab.tab.lessons") }, { key: "terms", label: t("agebab.tab.terms") }, { key: "mistakes", label: progress.mistakes.length ? `${t("agebab.tab.mistakes")} · ${progress.mistakes.length}` : t("agebab.tab.mistakes") }]} value={tab} onChange={setTab} style={styles.tabs} />
          {tab === "lessons" ? <LessonList onOpen={open} best={progress.best} /> : null}
          {tab === "terms" ? <TermList /> : null}
          {tab === "mistakes" ? <MistakesList items={rebuilt.items} lessons={READY} loading={rebuilt.loading} onReview={() => setReview(buildReview(progress.mistakes, Object.fromEntries(rebuilt.items.map((q) => [q.lesson, lessonFiles.get(q.lesson)])), AGEBAB))} /> : null}
        </>
      )}
      <BookRef>
        <Text style={styles.sources}>{t("agebab.sources")}</Text>
      </BookRef>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg, paddingBottom: spacing.xl * 2, maxWidth: 760, width: "100%", alignSelf: "center" },
  intro: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 26, color: colors.textSecondary },
  tabs: { marginBottom: 0 },
  flex: { flex: 1 },
  alignEnd: { alignItems: "flex-end" },
  dim: { color: colors.textSecondary, opacity: 0.7 },
  part: { gap: spacing.sm },
  partHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.md },
  partName: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.primaryDark },
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, backgroundColor: colors.surface, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: 12, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  rowLast: { borderBottomWidth: 0 },
  rowHover: { backgroundColor: colors.surfaceMuted },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.rubric },
  lessonNo: { width: 28, textAlign: "center", fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.primaryDark },
  gloss: { ...typography.caption, color: colors.textSecondary },
  note: { ...typography.caption, color: colors.textSecondary, fontStyle: "italic" },
  body: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 27, color: colors.textPrimary },
  kicker: { ...typography.label, fontSize: 12, letterSpacing: 0.6, color: colors.textSecondary, textTransform: "uppercase" },
  termRow: { gap: 6, paddingVertical: 12, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  termHead: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 8 },
  termName: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 27, color: colors.rubric },
  termLabels: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 20, color: colors.textSecondary },
  termFoot: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  back: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingVertical: 6, paddingHorizontal: 8, marginLeft: -8, borderRadius: radii.md },
  backText: { ...typography.label, color: colors.primaryDark },
  lessonHead: { gap: 4 },
  lessonTitle: { ...typography.h1Ethiopic, fontSize: 32, lineHeight: 44, color: colors.rubric },
  lessonName: { ...typography.bodyEthiopic, fontSize: 18, lineHeight: 27, color: colors.textSecondary },
  card: { gap: spacing.md },
  short: { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight },
  labelsBar: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  pill: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 6, paddingHorizontal: 12, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border },
  pillOn: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  pillText: { ...typography.label, color: colors.primaryDark },
  sectionHead: { gap: 2 },
  sectionTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 32, color: colors.rubric },
  sectionName: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 23, color: colors.textSecondary },
  quote: { gap: 4, paddingLeft: spacing.md, borderLeftWidth: 3, borderLeftColor: colors.primary },
  quoteText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 28, color: colors.textPrimary },
  table: { borderWidth: 1, borderColor: colors.borderMuted, borderRadius: radii.md, overflow: "hidden" },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  tableHead: { backgroundColor: colors.surfaceMuted },
  cell: { flex: 1, paddingVertical: 6, paddingHorizontal: 8 },
  cellNarrow: { flex: 0, width: 40, textAlign: "center" },
  cellHead: { ...typography.label, fontSize: 13, color: colors.textSecondary },
  cellGeez: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  cellText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  example: { gap: 6, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  exampleHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.md },
  lead: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 23, color: colors.primaryDark },
  line: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", columnGap: 2, rowGap: 6 },
  wordStack: { alignItems: "center", paddingHorizontal: 4, paddingVertical: 2, borderRadius: radii.sm },
  wordPicked: { backgroundColor: colors.primaryLight },
  bestBadge: { flexDirection: "row", alignItems: "center", gap: 2 },
  bestText: { ...typography.caption, color: colors.success },
  quizCta: { alignItems: "stretch" },
  wordHover: { backgroundColor: colors.surfaceMuted },
  label: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, lineHeight: 17, color: colors.rubric },
  labelHidden: { opacity: 0 },
  word: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 30, color: colors.textPrimary },
  am: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.textSecondary },
  en: { fontFamily: fontFamily.latinRegular, fontSize: 15, lineHeight: 22, color: colors.textPrimary, fontStyle: "italic" },
  noteBox: { gap: 2, padding: spacing.sm, borderRadius: radii.md, backgroundColor: colors.surfaceMuted },
  noteQuestion: { backgroundColor: colors.accentLight },
  noteKicker: { ...typography.label, fontSize: 12, color: colors.textSecondary },
  noteText: { ...typography.bodyEthiopic, fontSize: 14, lineHeight: 23, color: colors.textPrimary },
  block: { gap: 2 },
  partRow: { gap: 4, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  partTerm: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 27, color: colors.rubric },
  partWhose: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.primaryDark },
  sheetBody: { gap: spacing.md, paddingBottom: spacing.lg },
  sheetHead: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  sheetWord: { flex: 1, ...typography.h1Ethiopic, color: colors.textPrimary },
  sheetClose: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  sheetLabel: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.rubric },
  foldHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  foldAction: { ...typography.label, color: colors.primaryDark },
  printedPage: { gap: 4, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  printedLine: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 26, color: colors.textPrimary },
  bold: { fontFamily: fontFamily.ethiopicBold },
  underline: { textDecorationLine: "underline" },
  sup: { fontSize: 10, color: colors.rubric },
  prevNext: { flexDirection: "row", gap: spacing.md },
  step: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6, padding: spacing.sm, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  stepNext: { justifyContent: "flex-end" },
  stepTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 24, color: colors.rubric },
  sources: { ...typography.caption, color: colors.textSecondary, textAlign: "center" },
});
