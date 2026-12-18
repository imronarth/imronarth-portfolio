import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';
import { profile } from '@/content/profile';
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
        <meta name="author" content={profile.name} />
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
        <link rel="apple-touch-icon" href={`${profile.siteUrl}/avatar.png`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        {/* theme, intro and reveal flags are set before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* variable font for the cursor-reactive name (weight 100-1000, width 25-151) */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&display=swap" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: `${themeCss}\n${css}\n${motionCss}` }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${profile.siteUrl}/#person`,
      name: profile.name,
      alternateName: [profile.shortName, 'Imron Athoriq', 'imronarth'],
      url: `${profile.siteUrl}/`,
      image: `${profile.siteUrl}/avatar.png`,
      email: `mailto:${profile.email}`,
      jobTitle: profile.role,
      description:
        'Backend engineer in Jakarta, Indonesia building APIs, integrations and cloud IoT services with Laravel, Express.js and Azure.',
      worksFor: {
        '@type': 'Organization',
        name: profile.employer,
      },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Universitas Brawijaya' },
        { '@type': 'CollegeOrUniversity', name: 'Politeknik STMI Jakarta' },
      ],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Jakarta',
        addressCountry: 'ID',
      },
      sameAs: [profile.linkedin, profile.github, 'https://repository.ub.ac.id/id/eprint/235679/'],
      knowsAbout: [
        'Backend Engineering',
        'Laravel',
        'PHP',
        'Node.js',
        'Express.js',
        'REST APIs',
        'Azure IoT Hub',
        'Azure Service Bus',
        'MySQL',
        'SQL Server',
        'Docker',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${profile.siteUrl}/#website`,
      name: profile.name,
      alternateName: 'imronarth',
      url: `${profile.siteUrl}/`,
      author: { '@id': `${profile.siteUrl}/#person` },
    },
  ],
};

const headScript = `(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
    // the intro plays once per browser session
    if (sessionStorage.getItem('intro')) root.setAttribute('data-intro-seen', '');
    else sessionStorage.setItem('intro', '1');
  } catch (error) {}
  // if the app's JavaScript never starts, show everything instead of leaving it hidden
  setTimeout(function () { if (!root.classList.contains('motion-ready')) root.classList.add('reveal-all'); }, 4000);
})();`;

const css = `
html, body { background-color: var(--c-bg); transition: background-color 0.2s ease; }
::selection { background: var(--c-accent); color: var(--c-on-accent); }
a { text-decoration: none; }
a, [role="button"] { transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), background-color 0.25s ease, border-color 0.25s ease; }
input:focus, textarea:focus { outline: 2px solid var(--c-accent-border); outline-offset: 1px; }
*:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 2px; }
`;

const ease = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

const motionCss = `
/* ---- intro: count to 100 %, then slide away (CSS only, never blocks the page) */
@property --pct { syntax: '<integer>'; inherits: false; initial-value: 0; }
:root { --intro: 1.9s; }
html[data-intro-seen] { --intro: 0s; }
#preloader {
  position: fixed; inset: 0; z-index: 10000; background: var(--c-bg);
  display: flex; flex-direction: column; justify-content: flex-end; padding: 6vw;
  animation: preloader-out 0.8s cubic-bezier(0.76, 0, 0.24, 1) 1.5s forwards;
}
#preloader-name { color: var(--c-text-muted); font: 500 14px/1 Inter_500Medium, system-ui, sans-serif; letter-spacing: 0.3em; text-transform: uppercase; }
#preloader-count {
  color: var(--c-text); font: 700 clamp(72px, 16vw, 200px)/1 SpaceGrotesk_700Bold, system-ui, sans-serif; letter-spacing: -0.04em;
  counter-reset: pct var(--pct); animation: count 1.35s cubic-bezier(0.6, 0, 0.2, 1) forwards; margin-top: 12px;
}
#preloader-count::after { content: counter(pct) "%"; }
#preloader-bar { height: 2px; margin-top: 24px; background: var(--c-accent); transform-origin: left; animation: bar 1.35s cubic-bezier(0.6, 0, 0.2, 1) forwards; }
@keyframes count { to { --pct: 100; } }
@keyframes bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes preloader-out { to { transform: translateY(-100%); visibility: hidden; } }
html[data-intro-seen] #preloader { display: none; }

/* ---- hero entrance, staggered after the intro */
[data-hero] { animation: rise 1s ${ease} both; animation-delay: calc(var(--intro) + 0.08s); }
[data-hero="2"] { animation-delay: calc(var(--intro) + 0.18s); }
[data-hero="3"] { animation-delay: calc(var(--intro) + 0.3s); }
[data-hero="4"] { animation-delay: calc(var(--intro) + 0.42s); }
[data-hero="5"] { animation: rise-big 1.3s ${ease} both; animation-delay: calc(var(--intro) + 0.5s); }
[data-hero="6"] { animation-delay: calc(var(--intro) + 0.75s); }
@keyframes rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@keyframes rise-big { from { opacity: 0; transform: translateY(60px) scale(0.98); } to { opacity: 1; transform: none; } }

/* ---- ember glow drifting behind the hero */
[data-fx="glow"] {
  border-radius: 50%; opacity: 0.22; filter: blur(110px);
  background: radial-gradient(circle at 50% 50%, var(--c-accent), transparent 65%);
  animation: drift 14s ease-in-out infinite alternate;
}
@keyframes drift { from { transform: translate(-12%, 0) scale(1); } to { transform: translate(14%, 10%) scale(1.15); } }

/* ---- the cursor-reactive name: an accent outline behind each glyph */
[data-fx="pressure"] { isolation: isolate; user-select: none; }
[data-char] { position: relative; font-variation-settings: 'wght' 500, 'wdth' 100; will-change: font-variation-settings; }
[data-char]::after {
  content: attr(data-char); position: absolute; left: 0; top: 0; z-index: -1;
  color: transparent; -webkit-text-stroke: 2px var(--c-accent); font-variation-settings: inherit;
}

/* ---- scroll cue and pulses */
[data-fx="scrollline"] { position: relative; }
[data-fx="scrollline"]::after { content: ''; position: absolute; left: 0; top: -40%; width: 100%; height: 40%; background: var(--c-accent); animation: scrollline 1.8s ${ease} infinite; }
@keyframes scrollline { to { top: 100%; } }
[data-fx="pulse"] { animation: pulse 2s ease-in-out infinite; }
@keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 var(--c-accent-border); } 50% { box-shadow: 0 0 0 7px transparent; } }

/* ---- the scroll-expand card: grid lines and a warm glow */
[data-fx="media"] {
  background:
    radial-gradient(60% 80% at 50% 110%, var(--c-accent-soft), transparent 70%),
    radial-gradient(40% 50% at 85% 0%, var(--c-accent-soft), transparent 70%),
    linear-gradient(var(--c-border) 1px, transparent 1px) 0 0 / 48px 48px,
    linear-gradient(90deg, var(--c-border) 1px, transparent 1px) 0 0 / 48px 48px,
    var(--c-card);
}

/* ---- scroll reveal (only once JavaScript is running, so content is never lost) */
[data-reveal] { transition: opacity 0.9s ${ease}, transform 0.9s ${ease}; }
[data-delay="1"] { transition-delay: 0.08s; }
[data-delay="2"] { transition-delay: 0.16s; }
[data-delay="3"] { transition-delay: 0.24s; }
[data-delay="4"] { transition-delay: 0.32s; }
[data-delay="5"] { transition-delay: 0.4s; }
html.js:not(.reveal-all) [data-reveal]:not([data-revealed]) { opacity: 0; transform: translateY(36px); }
[data-word] { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: 0.06em; }
[data-letter] { display: inline-block; transition: transform 0.85s ${ease}; }
html.js:not(.reveal-all) [data-reveal]:not([data-revealed]) [data-letter] { transform: translateY(110%); }

/* ---- custom cursor (mouse and trackpad only) */
#cursor-dot, #cursor-ring { display: none; }
.has-cursor #cursor-dot, .has-cursor #cursor-ring {
  display: block; position: fixed; left: 0; top: 0; z-index: 9999; pointer-events: none; border-radius: 50%;
}
.has-cursor #cursor-dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--c-accent); }
.has-cursor #cursor-ring {
  width: 36px; height: 36px; margin: -18px 0 0 -18px; border: 1px solid var(--c-accent-border);
  transition: width 0.3s ${ease}, height 0.3s ${ease}, margin 0.3s ${ease}, background-color 0.3s ease, opacity 0.3s ease;
}
.has-cursor #cursor-ring[data-hover] { width: 64px; height: 64px; margin: -32px 0 0 -32px; background: var(--c-accent-soft); border-color: var(--c-accent); }
.cursor-out #cursor-dot, .cursor-out #cursor-ring { opacity: 0; }

/* ---- respect "reduce motion": no intro, no movement, everything visible */
@media (prefers-reduced-motion: reduce) {
  #preloader { display: none; }
  [data-hero], [data-fx="glow"], [data-fx="pulse"], [data-fx="scrollline"]::after { animation: none !important; }
  [data-reveal], [data-letter] { transition: none !important; opacity: 1 !important; transform: none !important; }
}
`;
