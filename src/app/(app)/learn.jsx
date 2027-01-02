import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { BookRef } from "../../components/BookRef";
import { LessonBlock, formById, useFill } from "../../components/learn/Blocks";
import { Practice } from "../../components/learn/Practice";
import { Button, Card, Icon, ScreenContainer } from "../../components/ui";
import { COURSES, LESSON_BY_ID } from "../../data/learn";
import { recordActivity } from "../../hooks/useActivity";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { markLessonDone, useLearn } from "../../hooks/useLearn";
import { useMounted } from "../../hooks/useMounted";
import { countLabel, doneCount, nextLesson, openCourses, pick } from "../../lib/learn";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";

// ትምህርት: short lessons of one idea, each ending in practice (src/data/learn.js).
// ?l=Z1.1 opens a lesson.
const open = (id) => router.setParams({ l: id });

const byHand = {}; // courses the learner opened or closed, kept while a lesson is open

function CourseCard({ course, done, current }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const num = (n) => countLabel([n, n], lang);
  const next = nextLesson(course, done);
  const [chosen, setChosen] = useState(byHand[course.id] ?? null);
  const shown = chosen ?? current;
  const fold = shown ? t("learn.closeCourse") : t("learn.openCourse", { n: num(course.lessons.length) });
  return (
    <Card style={styles.card}>
      <Text style={styles.small}>{`${t("learn.level", { n: countLabel([].concat(course.level, course.level).slice(0, 2), lang) })} · ${t("learn.progress", { d: num(doneCount(course, done)), n: num(course.lessons.length) })}`}</Text>
      <Text style={styles.courseName}>{course.name}</Text>
      <Text style={styles.body}>{pick(course.title, lang)}</Text>
      {shown ? <>
      <View style={styles.needs}>
        <Text style={styles.small}>{t("learn.needs")}</Text>
        {course.needs.map((n) => (
          <Pressable key={n.lesson} accessibilityRole="link" onPress={() => router.push({ pathname: "/agebab", params: { l: n.lesson } })} style={styles.linkRow}>
            <Text style={styles.link}>{pick(n.title, lang)}</Text>
          </Pressable>
        ))}
      </View>
      <View>
        {course.lessons.map((l, i) => (
          <Pressable key={l.id} onPress={() => open(l.id)} accessibilityRole="button" accessibilityLabel={`${num(i + 1)}. ${pick(l.goal, lang)}${done[l.id] ? `, ${t("learn.done")}` : ""}`}
            style={({ hovered }) => [styles.lessonRow, l === next && styles.lessonNext, hovered && styles.hover]}>
            <Text style={styles.lessonNum}>{num(i + 1)}</Text>
            <Text style={styles.lessonGoal}>{pick(l.goal, lang)}</Text>
            {done[l.id] ? <Icon name="checkmark" size={20} color={colors.success} /> : <Icon name="chevron-forward" size={18} color={colors.textSecondary} />}
          </Pressable>
        ))}
      </View>
      </> : null}
      <Button variant="secondary" aria-expanded={shown} accessibilityLabel={`${fold}, ${course.name}`} onPress={() => { byHand[course.id] = !shown; setChosen(!shown); }}>{fold}</Button>
    </Card>
  );
}

function LessonView({ course, lesson, n }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const fill = useFill();
  const form = formById(course.form);
  const [stage, setStage] = useState("read"); // read → practice → done
  const [missed, setMissed] = useState(0);
  const num = (x) => countLabel([x, x], lang);
  const next = course.lessons[n];
  const finish = (count, later) => {
    setMissed(count);
    setStage(later ? "later" : "done");
    if (!later) markLessonDone(lesson.id, count);
    recordActivity("learn");
  };
  return (
    <>
      <Pressable onPress={() => open(undefined)} accessibilityRole="button" style={styles.back}>
        <Icon name="chevron-back" size={18} color={colors.primaryDark} />
        <Text style={styles.link}>{t("learn.back")}</Text>
      </Pressable>
      <View>
        <Text style={styles.small}>{`${course.name} · ${t("learn.of", { i: num(n), n: num(course.lessons.length) })}`}</Text>
        <Text style={styles.title}>{fill(lesson.goal)}</Text>
        <BookRef><Text style={styles.small}>{lesson.ref}</Text></BookRef>
      </View>
      {stage === "read" ? (
        <>
          <Card style={styles.card}>{lesson.blocks.map((b, i) => <LessonBlock key={i} block={b} form={form} />)}</Card>
          <Button onPress={() => setStage("practice")}>{t("learn.start")}</Button>
        </>
      ) : null}
      {stage === "practice" ? <Practice lesson={lesson} form={form} onFinish={finish} /> : null}
      {stage === "later" ? (
        <Card style={styles.card}>
          <Text style={styles.body}>{t("learn.make.waiting")}</Text>
          <Button onPress={() => setStage("read")}>{t("learn.restart")}</Button>
          <Button variant="secondary" onPress={() => open(undefined)}>{t("learn.back")}</Button>
        </Card>
      ) : null}
      {stage === "done" ? (
        <Card style={styles.card}>
          <Text style={styles.courseName}>{t("learn.finished")}</Text>
          <Text style={styles.body}>{missed ? t("learn.missed", { n: num(missed) }) : t("learn.allRight")}</Text>
          {next ? <Button onPress={() => open(next.id)}>{t("learn.nextLesson", { name: fill(next.goal) })}</Button> : null}
          <Button variant="secondary" onPress={() => setStage("read")}>{t("learn.restart")}</Button>
        </Card>
      ) : null}
    </>
  );
}

export default function Learn() {
  const t = useT();
  const { l } = useLocalSearchParams();
  const { done } = useLearn();
  // the first draw matches the pre-built page (the list), then the linked lesson opens
  const at = useMounted() ? LESSON_BY_ID[l] : undefined;
  return (
    <ScreenContainer key={at?.lesson.id || "list"} scroll contentContainerStyle={styles.page}>
      {at ? <LessonView {...at} /> : (
        <>
          <Text style={styles.body}>{t("learn.intro")}</Text>
          {COURSES.map((c) => <CourseCard key={c.id} course={c} done={done} current={openCourses(COURSES, done).includes(c)} />)}
          <Text style={styles.small}>{t("learn.more")}</Text>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg, paddingBottom: spacing.xl * 2, maxWidth: 680, width: "100%", alignSelf: "center" },
  card: { gap: spacing.md },
  title: { fontFamily: fontFamily.ethiopicBold, fontSize: 25, lineHeight: 39, color: colors.rubric },
  courseName: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 33, color: colors.rubric },
  body: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  small: { ...typography.caption, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: colors.textSecondary },
  needs: { gap: 2 },
  link: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.primaryDark },
  linkRow: { minHeight: 44, justifyContent: "center" },
  back: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44, alignSelf: "flex-start" },
  lessonRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 52, paddingHorizontal: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  lessonNext: { backgroundColor: colors.primaryLight, borderRadius: radii.sm },
  lessonNum: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.textSecondary, minWidth: 20, textAlign: "center" },
  lessonGoal: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  hover: { backgroundColor: colors.surfaceMuted },
});
