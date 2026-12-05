import { useEffect } from 'react';
import { Modal } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth } from '../AuthProvider';
import Appointment from '../app/appointment';
import Documents from '../app/documents';
import Login from '../app/login';
import Premium from '../app/premium';
import Privacy from '../app/privacy';
import { colors } from '../colors';
import { closeScreen, useScreen } from '../screens';

export default function ScreenModals() {
  const screen = useScreen();
  const { session } = useAuth();

  // Giriş yapılınca giriş penceresini kapat
  useEffect(() => {
    if (screen === 'login' && session) closeScreen();
  }, [screen, session]);

  return (
    <Modal
      visible={screen !== null}
      animationType="slide"
      onRequestClose={closeScreen}
    >
      <SafeAreaProvider style={{ flex: 1, backgroundColor: colors.background }}>
        {screen === 'documents' ? <Documents initialTab="upload" /> : null}
        {screen === 'mydocs' ? <Documents initialTab="list" /> : null}
        {screen === 'appointment' ? <Appointment /> : null}
        {screen === 'premium' ? <Premium /> : null}
        {screen === 'privacy' ? <Privacy /> : null}
        {screen === 'login' ? <Login /> : null}
      </SafeAreaProvider>
    </Modal>
  );
}
