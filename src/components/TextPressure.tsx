import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View, type HostInstance } from 'react-native';
import { colors, fonts } from '@/theme';
import { data } from './motion';

const MIN = { wght: 260, wdth: 72 };
const MAX = { wght: 1000, wdth: 151 };

// A word in a variable font (Roboto Flex) whose letters get heavier and wider the closer the
// pointer is. Without a mouse, a virtual pointer drifts across it so it still feels alive.
// Pauses while off screen; static with reduced motion and on native.
export function TextPressure({ text, width }: { text: string; width: number }) {
  const box = useRef<HostInstance>(null);
  const letters = useRef<(HostInstance | null)[]>([]);
  const size = Math.round(Math.min(width * 0.25, 300));

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const container = box.current as unknown as HTMLElement | null;
    const els = letters.current.map((el) => el as unknown as HTMLElement | null).filter((el): el is HTMLElement => !!el);
    if (!container || !els.length) return;

    const set = (el: HTMLElement, t: number) => {
      el.style.fontVariationSettings = `'wght' ${Math.round(MIN.wght + (MAX.wght - MIN.wght) * t)}, 'wdth' ${Math.round(MIN.wdth + (MAX.wdth - MIN.wdth) * t)}`;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => set(el, 0.7));
      return;
    }

    let pointer = { x: 0, y: 0 };
    let lastMove = -Infinity;
    let current = { x: 0, y: 0 };
    let visible = true;
    let frame = 0;

    const move = (event: MouseEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      lastMove = performance.now();
    };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(container);

    const tick = (now: number) => {
      if (visible) {
        const area = container.getBoundingClientRect();
        // follow the real pointer for a few seconds after it moves, otherwise sweep across the word
        const target = now - lastMove < 3500
          ? pointer
          : { x: area.left + area.width * (0.5 + 0.48 * Math.sin(now / 1300)), y: area.top + area.height / 2 };
        current = { x: current.x + (target.x - current.x) * 0.12, y: current.y + (target.y - current.y) * 0.12 };
        const reach = Math.max(area.width * 0.32, 160);
        for (const el of els) {
          const glyph = el.getBoundingClientRect();
          const distance = Math.hypot(current.x - (glyph.left + glyph.width / 2), current.y - (glyph.top + glyph.height / 2));
          set(el, Math.max(0, 1 - distance / reach));
        }
      }
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', move, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener('mousemove', move);
    };
  }, []);

  return (
    <View ref={box} accessible accessibilityLabel={text} style={[styles.row, { height: size * 0.92 }]} {...data({ fx: 'pressure' })}>
      {[...text].map((letter, i) => (
        <Text
          key={i}
          ref={(el) => { letters.current[i] = el; }}
          {...data({ char: letter })}
          style={[styles.letter, { fontSize: size, lineHeight: size * 0.92 }]}
        >
          {letter}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  letter: {
    color: colors.text,
    fontFamily: Platform.OS === 'web' ? `"Roboto Flex", ${fonts.display}, sans-serif` : fonts.display,
    textTransform: 'uppercase',
  },
});
