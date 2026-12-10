import { Platform, Vibration } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';

export async function copyText(value: string) {
  const text = value.trim();
  if (!text) {
    return false;
  }

  Clipboard.setString(text);

  if (Platform.OS === 'ios') {
    Vibration.vibrate();
  } else {
    Vibration.vibrate(40);
  }

  return true;
}
