import {
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { DefaultTheme, ThemeProvider, Tabs } from 'expo-router';

import { AuthProvider } from '@/AuthProvider';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import DostiTabBar from '@/components/DostiTabBar';
import ScreenModals from '@/components/ScreenModals';
import ShopModal from '@/components/ShopModal';
import { colors } from '@/colors';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  if (!loaded && !error) return null;

  return (
    <AuthProvider>
      <ThemeProvider value={DefaultTheme}>
        <AnimatedSplashOverlay />
        <Tabs
          tabBar={() => <DostiTabBar />}
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: colors.background },
          }}
        >
          <Tabs.Screen name="index" />
          <Tabs.Screen name="health" />
          <Tabs.Screen name="ai" />
          <Tabs.Screen name="profile" />
          <Tabs.Screen name="explore" />
        </Tabs>
        <ShopModal />
        <ScreenModals />
      </ThemeProvider>
    </AuthProvider>
  );
}
