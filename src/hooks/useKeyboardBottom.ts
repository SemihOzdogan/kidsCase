import { useEffect, useState } from 'react';
import { Dimensions, Keyboard, Platform } from 'react-native';

function offsetFromEvent(event: {
  endCoordinates: { screenY: number; height: number };
}): number {
  if (Platform.OS === 'ios') {
    return Math.max(0, Math.round(event.endCoordinates.height));
  }

  const windowHeight = Dimensions.get('window').height;
  const gap = Math.round(windowHeight - event.endCoordinates.screenY);
  return gap <= 8 ? 0 : Math.max(0, gap);
}

/**
 * Tracks keyboard open state and bottom offset for accessory bars.
 */
export function useKeyboardBottom() {
  const [bottomOffset, setBottomOffset] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = Keyboard.addListener(showEvent, event => {
      setBottomOffset(offsetFromEvent(event));
      setKeyboardOpen(true);
    });
    const onChange =
      Platform.OS === 'ios'
        ? Keyboard.addListener('keyboardWillChangeFrame', event => {
            if (event.endCoordinates.height <= 0) {
              setBottomOffset(0);
              setKeyboardOpen(false);
              return;
            }
            setBottomOffset(offsetFromEvent(event));
            setKeyboardOpen(true);
          })
        : null;
    const onHide = Keyboard.addListener(hideEvent, () => {
      setBottomOffset(0);
      setKeyboardOpen(false);
    });

    return () => {
      onShow.remove();
      onChange?.remove();
      onHide.remove();
    };
  }, []);

  return { bottomOffset, keyboardOpen };
}
