import { useEffect, useMemo } from "react";
import AGEBAB from "../data/agebab.json";
import { useAuth } from "../context/AuthContext";
import { useWordProgress } from "../context/WordProgressContext";
import { useAppLanguage } from "./useAppLanguage";
import { useActivityLoaded, useActivityLog } from "./useActivity";
import { useAgebabProgress } from "./useAgebabProgress";
import { updateRoad, useRoad } from "./useRoad";
import { decide, progressVerdict, roadNow } from "../lib/road";
import { useHomePosts } from "./useHomePosts";
import { useBadges } from "./useDueCount";
import { useLexiconWordOfDay } from "./useLexicon";
import { useVerbBank } from "./useVerbBank";
import { activeDays, agebabToday, dayKey, lastDays, streaks } from "../lib/activity";
import { todayProgress } from "../lib/daily";
import { ETH_MONTHS, ETH_WEEKDAYS, ethDayLabel, toEthiopian } from "../lib/ethiopianDate";
import { dateLocale } from "../i18n";
import { dayVerse, glossesOf, headsOf } from "../lib/lexicon";
import { masteryLevels, mistakesByLesson, nextLesson, pathStats, pathWindow, qineToday, readyLessons, reviewMinutes } from "../lib/homeWeek";
import { dueQueue } from "../lib/verbQuiz";
import { zikirToday } from "../lib/zikirToday";
import { useNow } from "../lib/appResume";
import { hasContent, loadDraft } from "../lib/meaqeniDraft";

const OUTLINE = AGEBAB.outline;
const LESSONS = readyLessons(OUTLINE);

// Everything the home page shows, from what the app already keeps. Nothing here is made up:
// a number with no source is null or 0, and the blocks say so.
export function useHomeData(wide) {
  const now = useNow();
  const { lang } = useAppLanguage();
  const { user, loading: authLoading } = useAuth();
  const wp = useWordProgress();
  const agebab = useAgebabProgress();
  const log = useActivityLog();
  const logLoaded = useActivityLoaded();
  const badges = useBadges();
  const { bank } = useVerbBank();
  const lexDay = useLexiconWordOfDay();
  const userId = user?.id ?? null;
  const blog = useHomePosts(userId, now);

  const ownPosts = blog.ownPosts;
  const stats = wp.stats;

  const saints = useMemo(() => zikirToday(new Date(now), 2), [now]);
  const dateLine = useMemo(() => {
    const e = saints.eth;
    const name = saints.fasts[0] || saints.feasts[0];
    return [ETH_WEEKDAYS[e.weekday], ethDayLabel(e), name].filter(Boolean).join(" · ");
  }, [saints]);
  const gregorian = new Date(now).toLocaleDateString(dateLocale(lang) || "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const activity = { stats, runs: wp.runs, progress: { best: agebab.best, mistakes: agebab.mistakes }, ownPosts, log };
  const days = useMemo(() => lastDays(activity, wide ? 84 : 35, now), [stats, wp.runs, agebab.best, agebab.mistakes, ownPosts, log, wide, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const streak = useMemo(() => streaks(activeDays(activity), now), [stats, wp.runs, agebab.best, agebab.mistakes, ownPosts, log, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const daysRange = useMemo(() => {
    const month = (c) => ETH_MONTHS[toEthiopian(new Date(c.day)).month - 1];
    const a = month(days[0]);
    const b = month(days[days.length - 1]);
    return a === b ? a : `${a} – ${b}`;
  }, [days]);

  const progressNow = wp.ready ? todayProgress(stats, now) : { total: 0, learned: 0, skipped: 0 };
  const today = {
    words: { total: progressNow.total, done: progressNow.learned + progressNow.skipped },
    agebab: agebabToday(activity, now),
    qineDone: qineToday(ownPosts, userId, now) > 0,
    signedIn: Boolean(userId),
  };

  const next = nextLesson(OUTLINE, agebab.best);

  // Whether this is a new learner is decided once, when everything kept has been read.
  const { road, ready: roadReady } = useRoad();
  const account = userId ?? "anon";
  const decided = account in road.started;
  // own posts are read after the account is known, so wait for them too
  const settled = roadReady && logLoaded && agebab.loaded && wp.ready && !blog.loading && (!userId || ownPosts !== null) && !authLoading;
  const accountRead = { words: wp.mode === "account", lessons: agebab.accountRead, posts: blog.ownRead };
  // today's entries are this first visit itself
  const days0 = Object.keys(log || {}).filter((day) => day !== dayKey(now));
  const facts = { signedIn: Boolean(userId), accountRead, best: agebab.best, mistakes: agebab.mistakes, stats, runs: wp.runs, posts: ownPosts, days: days0 };
  const verdict = progressVerdict(facts);
  useEffect(() => {
    if (!settled || decided || verdict === null) return;
    // a half-measured ቅኔ on this device is progress too
    loadDraft().then((draft) => updateRoad((r) => decide(r, account, progressVerdict({ ...facts, draft: hasContent(draft) }))));
  }, [settled, decided, account, verdict]); // eslint-disable-line react-hooks/exhaustive-deps
  const titleOf = (id) => LESSONS.find((l) => l.id === id)?.title || id;
  const due = badges.due;
  const mistakes = agebab.mistakes.length;
  const review = {
    due,
    mistakes,
    minutes: reviewMinutes(due, mistakes),
    dueWords: bank && wp.ready ? dueQueue(stats, now, 6).map((id) => bank.byId[id]).filter(Boolean) : [],
    mistakeLessons: mistakesByLesson(agebab.mistakes).slice(0, 4).map((m) => ({ ...m, title: titleOf(m.lesson) })),
  };

  // The same word as the dictionary page: the lexicon's word of the day with its verse; until
  // the database has that, or when it gives nothing, a verb of the bank with every meaning.
  const word = useMemo(() => {
    if (!bank || lexDay.loading) return null;
    const lex = lexDay.word;
    if (lex) {
      const verb = bank.words.find((e) => e.word === lex.headword) || bank.words.find((e) => lex.spellings.includes(e.word));
      return { word: lex.headword, id: verb?.id ?? null, tr: verb?.tr ?? glossesOf(lex), lex, verse: dayVerse(lex, "ti"), head: headsOf(lex)[0]?.head ?? null };
    }
    const full = bank.words.filter((e) => e.tr.ti.length && e.tr.am.length && e.tr.en.length);
    if (!full.length) return null;
    const d = new Date(now);
    const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const pick = full[(day * 7919) % full.length];
    return { word: pick.word, id: pick.id, tr: pick.tr, lex: null, verse: null, head: null };
  }, [bank, lexDay.loading, lexDay.word, now]);

  return {
    lang,
    signedIn: Boolean(userId),
    saints,
    dateLine,
    gregorian,
    streak,
    days,
    daysRange,
    today,
    next,
    road: roadNow(road, account, agebab.best),
    lessons: LESSONS,
    path: pathStats(OUTLINE, agebab.best),
    pathWindow: pathWindow(OUTLINE, agebab.best, wide ? 11 : 7),
    review,
    word,
    mastery: bank && wp.ready ? masteryLevels(bank, stats) : null,
    fathers: blog.fathers,
  };
}

