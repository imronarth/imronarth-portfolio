import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// The HTML document around every statically rendered page (web only, runs at build time).
export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#08090B" />
        <meta name="author" content="Imron Athoriq Firjatulloh" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: css }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

const css = `
html, body { background-color: #08090B; color-scheme: dark; }
::selection { background: #FF7A1A; color: #140A02; }
a { text-decoration: none; }
input:focus, textarea:focus { outline: 2px solid rgba(255, 122, 26, 0.5); outline-offset: 1px; }
*:focus-visible { outline: 2px solid #FF7A1A; outline-offset: 2px; }
`;
