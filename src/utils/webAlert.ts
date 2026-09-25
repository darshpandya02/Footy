import { Alert, AlertButton, Platform } from 'react-native';

// react-native-web's Alert.alert is a no-op, which silently swallows error
// messages and confirmation dialogs (e.g. Logout). Map it to browser dialogs.
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    const actions = (buttons || []).filter((b) => b.style !== 'cancel');
    const cancel = (buttons || []).find((b) => b.style === 'cancel');
    if (actions.length <= 1 && !cancel) {
      window.alert(text);
      actions[0]?.onPress?.();
      return;
    }
    if (window.confirm(text)) {
      actions[actions.length - 1]?.onPress?.();
    } else {
      cancel?.onPress?.();
    }
  };
}
