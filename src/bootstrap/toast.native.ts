import { setNotifier } from '@/src/validation/ui/notifier';
import Toast from 'react-native-toast-message';

export function setupNotifier() {
  console.log('')
  setNotifier(({ type, title, message, duration, position }) => {
    Toast.show({
      type,
      text1: title,
      text2: message,
      visibilityTime: duration,
      position, // 'top' | 'bottom'
    });
  });
}

export { Toast };
