import { useEffect } from "react";
import { View } from "react-native";
import { useGlobalSearchParams, usePathname, useSegments } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { colors } from "../../theme";
import { AppHeader } from "../../components/AppHeader";
import { DrawerContent } from "../../components/DrawerContent";
import { BottomTabs } from "../../components/nav/BottomTabs";
import { useIsWide } from "../../hooks/useIsWide";
import { pageInfo, sectionOf } from "../../lib/navigation";
import { useT } from "../../hooks/useAppLanguage";
import { markRoadStep } from "../../hooks/useRoad";
import { stepFor } from "../../lib/road";

// Wide screens: a permanent sidebar. Phones: bottom tabs, hidden inside a game
// (pages with a Back to a hub) so nothing gets tapped by accident.
export default function AppLayout() {
  const wide = useIsWide();
  const t = useT();
  const route = useSegments()[1] || "index";
  const showTabs = !wide && !pageInfo(route).backTo;

  // "Start here": opening one of its ten pages ticks that step
  const pathname = usePathname();
  const { l, t: form } = useGlobalSearchParams();
  useEffect(() => {
    const step = stepFor(pathname, { l, t: form });
    if (step) markRoadStep(step);
  }, [pathname, l, form]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Drawer
        screenOptions={{
          headerShown: true,
          header: (props) => <AppHeader {...props} />,
          drawerType: wide ? "permanent" : "front",
          swipeEnabled: false,
          drawerStyle: {
            width: 264,
            backgroundColor: colors.surface,
            borderRightWidth: 1,
            borderRightColor: colors.border,
          },
          overlayColor: "transparent",
        }}
        drawerContent={(props) => <DrawerContent {...props} />}
      >
        <Drawer.Screen name="index" options={{ title: "ቤተ ቅኔ", headerShown: false }} />
        <Drawer.Screen name="dictionary" options={{ title: "መዝገበ ቃላት" }} />
        <Drawer.Screen name="verb-roots" options={{ title: "ግሲ" }} />
        <Drawer.Screen name="meaqeni" options={{ title: "መዐቀኒ" }} />
        <Drawer.Screen name="zema" options={{ title: "ዜማ" }} />
        <Drawer.Screen name="zikir" options={{ title: "ዝክረ ዕለት" }} />
        <Drawer.Screen name="learn" options={{ title: "ትምህርት" }} />
        <Drawer.Screen name="read" options={{ title: "ንባበ ቅኔ" }} />
        <Drawer.Screen name="agebab" options={{ title: "አገባብ" }} />
        <Drawer.Screen name="bet" options={{ title: "የቅኔ ቤቶች" }} />
        <Drawer.Screen name="today" options={{ title: "ዮም" }} />
        <Drawer.Screen name="review" options={{ title: "ቀጸላ" }} />
        <Drawer.Screen name="progress" options={{ title: "ልህቀት" }} />
        <Drawer.Screen name="game" options={{ title: "ተውኔት" }} />
        <Drawer.Screen name="shooter" options={{ title: "ቀስት" }} />
        <Drawer.Screen name="kal" options={{ title: "ቃል" }} />
        <Drawer.Screen name="memory-match" options={{ title: t("game.memory") }} />
        <Drawer.Screen name="guess-action" options={{ title: t("game.guess") }} />
        <Drawer.Screen name="unscramble" options={{ title: t("game.unscramble") }} />
        <Drawer.Screen name="lightning" options={{ title: t("game.lightning") }} />
        <Drawer.Screen name="verb-sort" options={{ title: t("game.sort") }} />
        <Drawer.Screen name="boss-battle" options={{ title: t("game.boss") }} />
        <Drawer.Screen name="heads" options={{ title: "ርእስ" }} />
        <Drawer.Screen name="verb-quiz" options={{ title: "ግሲ ፈተና" }} />
        <Drawer.Screen name="blog" options={{ title: "ቅኔ" }} />
        <Drawer.Screen name="account" options={{ title: t("nav.account") }} />
        <Drawer.Screen name="day-note" options={{ title: t("daynote.title") }} />
        <Drawer.Screen name="about" options={{ title: "በእንተ ቤተ ቅኔ" }} />
        <Drawer.Screen name="more" options={{ title: "ቤተ ቅኔ" }} />
      </Drawer>
      {showTabs ? <BottomTabs section={sectionOf(route)} /> : null}
    </View>
  );
}
