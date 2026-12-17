import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, TextInput, ScrollView } from 'react-native';

/**
 * Khi bàn phím mở, cuộn ô đang gõ lên đầu màn để nút ngay dưới nó cũng nhìn thấy.
 * Android vẽ tràn viền nên không tự làm; `keyboardHeight` để chừa chỗ cuộn ở cuối trang.
 */
export function useKeyboardScroll(topGap = 24) {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      // Chờ khung hình sau để trang đã có chỗ đệm rồi mới cuộn.
      setTimeout(() => {
        const input = TextInput.State.currentlyFocusedInput();
        const inner = ref.current?.getInnerViewRef();
        if (!input || !inner) return;
        input.measureLayout(
          inner as never,
          (_x, y) => ref.current?.scrollTo({ y: Math.max(0, y - topGap), animated: true }),
          () => {},
        );
      }, 100);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [topGap]);
  return { ref, keyboardHeight };
}
