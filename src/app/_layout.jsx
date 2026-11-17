import { useEffect } from "react";
import { Platform } from "react-native";
import { Stack, router, useRootNavigationState } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, Menbere_400Regular, Menbere_600SemiBold, Menbere_700Bold } from "@expo-google-fonts/menbere";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { WordProgressProvider } from "../context/WordProgressContext";
import { ToastHost, toast } from "../components/Toast";
import { DesignLab } from "../components/DesignLab";
import { BookOpening } from "../components/manuscript/BookOpening";
import { tNow } from "../hooks/useAppLanguage";

SplashScreen.preventAutoHideAsync();

// Native apps wait for the fonts before drawing. The web doesn't: its fonts are WOFF2 files
// declared in +html.jsx that swap in when they arrive, so the pre-built page shows at once.
const WEB = Platform.OS === "web";
const NATIVE_FONTS = WEB ? {} : { Menbere_400Regular, Menbere_600SemiBold, Menbere_700Bold };

// Losing and finding the connection, said once each time (answers are kept on the
// device meanwhile and sent when it's back).
function ConnectionToasts() {
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return undefined;
    const offline = () => toast(tNow("net.offline"), { duration: 4500 });
    const online = () => toast(tNow("net.online"));
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);
  return null;
}

// A "set a new password" link signs the person in for that one purpose; send them to the
// form wherever the link landed.
function PasswordRecoveryRedirect() {
  const { passwordRecovery } = useAuth();
  const navigation = useRootNavigationState();
  useEffect(() => {
    if (passwordRecovery && navigation?.key) router.replace("/auth/reset-password");
  }, [passwordRecovery, navigation?.key]);
  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(NATIVE_FONTS);
  const ready = WEB || fontsLoaded || fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Wide screens hide the pre-built phone layout (see +html.jsx) until the real one is
  // drawn: two frames after the app first renders, by which time the width is known.
  useEffect(() => {
    if (!WEB || typeof document === "undefined") return;
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.setAttribute("data-ready", "")));
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <WordProgressProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(app)" />
            <Stack.Screen name="admin" />
            <Stack.Screen name="auth" />
          </Stack>
          <PasswordRecoveryRedirect />
          <ConnectionToasts />
          <ToastHost />
          <BookOpening />
          <DesignLab />
        </WordProgressProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
