import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';
import { palettes, themeCss } from '@/theme';

// The HTML document around every statically rendered page (web only, runs at build time).
export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content={palettes.dark.bg} media="(prefers-color-scheme: dark)" />
        <meta name="theme-color" content={palettes.light.bg} media="(prefers-color-scheme: light)" />
        <meta name="author" content="Imron Athoriq Firjatulloh" />
        {/* apply a saved theme before the first paint, so the page never flashes the other one */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: `${themeCss}\n${css}` }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

const themeScript = `(function () {
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
  } catch (error) {}
})();`;

const css = `
html, body { background-color: var(--c-bg); transition: background-color 0.2s ease; }
::selection { background: var(--c-accent); color: var(--c-on-accent); }
a { text-decoration: none; }
input:focus, textarea:focus { outline: 2px solid var(--c-accent-border); outline-offset: 1px; }
*:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
`;
