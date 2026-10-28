import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, Text, View, type HostInstance, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

// Web-only motion, driven by CSS in +html.tsx and a few DOM listeners. Everything degrades to
// static content: on native, without JavaScript, and with "reduce motion" switched on.

const isWeb = Platform.OS === 'web';

// react-native-web renders `dataSet` as data-* attributes, which the CSS hooks onto
export const data = (attributes: Record<string, string>) => ({ dataSet: attributes }) as object;

const reducedMotion = () => isWeb && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => isWeb && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const dom = (ref: { current: unknown }) => ref.current as HTMLElement | null;

// ---- scroll reveal

// Fades and lifts its children in when they scroll into view. `delay` is 0-5 (steps of 80 ms).
export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  return <View {...data({ reveal: 'true', delay: String(delay) })} style={style}>{children}</View>;
}

// One observer for the whole app: marks [data-reveal] elements as they enter the viewport,
// including ones added later (route changes, project filters).
export function useRevealObserver() {
  useEffect(() => {
    if (!isWeb) return;
    const root = document.documentElement;
    root.classList.add('motion-ready');
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      root.classList.add('reveal-all');
      return;
    }

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-revealed', 'true');
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    const watch = (node: ParentNode) => node.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => io.observe(el));
    watch(document);
    const mo = new MutationObserver((mutations) => {
      for (const mutation of mutations) mutation.addedNodes.forEach((node) => node instanceof Element && watch(node.parentNode ?? node));
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

// ---- split heading

// A heading whose letters rise one after another when its <Reveal> parent is revealed.
// Screen readers get the whole text from the label, not letter by letter.
export function SplitHeading({ text, style, level = 2 }: { text: string; style?: StyleProp<TextStyle>; level?: number }) {
  let index = 0;
  const words = text.split(' ');
  return (
    <Text role="heading" aria-level={level} accessibilityLabel={text} style={style}>
      {words.map((word, w) => (
        <Text key={w}>
          <Text {...data({ word: 'true' })}>
            {[...word].map((letter, i) => (
              <Text key={i} {...data({ letter: 'true' })} style={{ transitionDelay: `${(index++) * 24}ms` } as TextStyle}>{letter}</Text>
            ))}
          </Text>
          {w < words.length - 1 ? ' ' : ''}
        </Text>
      ))}
    </Text>
  );
}

// ---- magnetic buttons

// Pulls its child a little toward the cursor while hovered, then springs back.
export function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HostInstance>(null);
  useEffect(() => {
    const el = dom(ref);
    if (!el || !finePointer() || reducedMotion()) return;
    el.style.transition = 'transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1)';
    const move = (event: MouseEvent) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - (box.left + box.width / 2)) * strength;
      const y = (event.clientY - (box.top + box.height / 2)) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const leave = () => { el.style.transform = ''; };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); };
  }, [strength]);
  return <View ref={ref} style={{ alignSelf: 'flex-start' }}>{children}</View>;
}

// ---- custom cursor

// A dot that follows the pointer exactly and a ring that trails it and grows over links.
// Mouse and trackpad only; the system cursor stays visible for precision.
export function Cursor() {
  const dot = useRef<HostInstance>(null);
  const ring = useRef<HostInstance>(null);

  useEffect(() => {
    const dotEl = dom(dot);
    const ringEl = dom(ring);
    if (!dotEl || !ringEl || !finePointer() || reducedMotion()) return;
    document.documentElement.classList.add('has-cursor');

    let x = -100, y = -100, rx = -100, ry = -100, frame = 0;
    const move = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
      dotEl.style.transform = `translate(${x}px, ${y}px)`;
      const target = event.target as Element | null;
      ringEl.toggleAttribute('data-hover', !!target?.closest('a, button, [role="button"], input, textarea'));
      document.documentElement.classList.remove('cursor-out');
    };
    const out = () => document.documentElement.classList.add('cursor-out');
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ringEl.style.transform = `translate(${rx}px, ${ry}px)`;
      frame = requestAnimationFrame(loop);
    };
    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseleave', out);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseleave', out);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  if (!isWeb) return null;
  return (
    <>
      <View ref={ring} nativeID="cursor-ring" pointerEvents="none" />
      <View ref={dot} nativeID="cursor-dot" pointerEvents="none" />
    </>
  );
}

// ---- intro

// Counter from 0 to 100 %, then the panel slides away. Pure CSS (see +html.tsx), so it never
// blocks the page; shown once per browser session and skipped with reduced motion.
export function Preloader({ name }: { name: string }) {
  if (!isWeb) return null;
  return (
    <View nativeID="preloader" aria-hidden>
      <Text nativeID="preloader-name">{name}</Text>
      <Text nativeID="preloader-count" />
      <View nativeID="preloader-bar" />
    </View>
  );
}
