import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withSidebar } from 'vitepress-sidebar';
import container from 'markdown-it-container';
import packageJson from '../../packages/react/package.json' with { type: 'json' };
import {
  defineConfig,
  HeadConfig,
  MarkdownRenderer,
  SiteData,
  TransformContext,
  UserConfig
} from 'vitepress';
import { withI18n } from 'vitepress-i18n';
import ReactPlugin from '@vitejs/plugin-react';
import type { VitePressI18nOptions } from 'vitepress-i18n/types';
import type { VitePressSidebarOptions } from 'vitepress-sidebar/types';
import { DEFAULT_FRAMEWORK, FRAMEWORK_HEAD_SCRIPT, FRAMEWORK_IDS } from './data/frameworks';

const vitePressDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(vitePressDir, '../..');
const srcDir = resolve(rootDir, 'docs');

const defaultLocale: string = 'en';
const supportLocales: string[] = [defaultLocale, 'ko'];
const siteUrl = packageJson.homepage.replace(/\/+$/, '');
/**
 * The browsable repository URL, from the one npm accepts.
 *
 * `repository.url` has to be a git URL or npm rewrites it on publish and warns
 * every time — which means it carries a `git+` prefix and a `.git` suffix that
 * a browser has no use for. Both are stripped here rather than a second, plain
 * copy of the URL being kept in this file, because two spellings of one address
 * is exactly how an edit link ends up pointing somewhere that no longer exists.
 */
const repoUrl = packageJson.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
const editLinkPattern = `${repoUrl}/edit/main/docs/:path`;
const npmUrl = `https://www.npmjs.com/package/${packageJson.name}`;

/**
 * The pub.dev page, read off the Flutter package's own manifest rather than
 * written out. The two package names differ (`material-plus-ui` against
 * `material_plus_ui`), and one of them being wrong in the navbar is exactly the
 * kind of thing nobody notices. No YAML parser for one line.
 */
const pubUrl = `https://pub.dev/packages/${
  readFileSync(resolve(rootDir, 'packages/flutter/pubspec.yaml'), 'utf8').match(
    /^name:\s*(\S+)/m
  )?.[1] ?? 'material_plus_ui'
}`;

/**
 * Dart's own logo, for the pub.dev link in the navbar.
 *
 * A social link's icon is either a name VitePress ships or an SVG string, and
 * there is no name for pub.dev. The mark is Dart's rather than Flutter's
 * because the link goes to a package on a Dart registry, and the Flutter mark is
 * already the sidebar switch's, where it means "the Flutter half of this page".
 * `currentColor` is what lets the navbar hover it like the icons beside it.
 */
const dartIcon =
  '<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
  '<title>pub.dev</title>' +
  '<path fill="currentColor" d="M4.105 4.105S9.158 1.58 11.684.316a3.1 3.1 0 0 1 1.481-.315c.766.047 ' +
  '1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818' +
  '.316-1.105zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263zm12.055-.678c-.899' +
  '-.896-1.809-1.78-2.74-2.643c-.302-.267-.567-.468-1.07-.462c-.37.014-.87.195-.87.195L6.341 4.105z"/>' +
  '</svg>';

/** A glob Vite can read on either platform — `resolve` gives Windows backslashes. */
const glob = (pattern: string) => resolve(rootDir, pattern).replaceAll('\\', '/');

/** `/` for whichever locale is the default, `/{lang}/` for every other one. */
const localeBase = (lang: string) => (lang === defaultLocale ? '/' : `/${lang}/`);

const commonSidebarConfig: VitePressSidebarOptions = {
  debugPrint: false,
  collapsed: false,
  capitalizeFirst: true,
  useTitleFromFileHeading: true,
  useTitleFromFrontmatter: true,
  useFolderTitleFromIndexFile: true,
  // Without this the components group stops linking to the index page that
  // lists them all.
  useFolderLinkFromIndexFile: true,
  frontmatterOrderDefaultValue: 9,
  sortMenusByFrontmatterOrder: true
};

/**
 * The sidebar groups the folder tree cannot name.
 *
 * The changelog and the browser support page are loose pages with no folder of
 * their own, and the components index cannot both be a heading and a row under
 * it. Left to the generator the two loose pages would sit at the root with no
 * heading over them at all.
 *
 * `examples/` has no `index.md` on purpose, so it cannot take its heading from a
 * page either: `/examples/` is not a page, it is four of them — one screen each
 * — and an index that only listed the four would be a row of links standing
 * where the heading already is. Left to the generator its label would also be
 * the English word capitalised, over Korean pages.
 */
const groupLabels: Record<
  string,
  { overview: string; examples: string; more: string; design: string }
> = {
  en: {
    overview: 'All components',
    examples: 'Examples',
    more: 'Discover more',
    design: 'Design'
  },
  ko: {
    overview: '모든 컴포넌트',
    examples: '예제',
    more: '더 알아보기',
    design: '디자인'
  }
};

const vitePressSidebarConfig = [
  ...supportLocales.map((lang) => {
    return {
      ...commonSidebarConfig,
      documentRootPath: `/${lang}`,
      resolvePath: localeBase(lang),
      ...(defaultLocale === lang ? {} : { basePath: localeBase(lang) })
    };
  })
];

/** The same four destinations in every locale, prefixed with its base. */
const navFor = (lang: string, labels: [string, string, string, string]) => [
  { text: labels[0], link: `${localeBase(lang)}guide/getting-started` },
  // The design section's own first page, which is the overview of the rest of
  // it rather than one topic out of four.
  { text: labels[1], link: `${localeBase(lang)}design/design-language` },
  { text: labels[2], link: `${localeBase(lang)}components/` },
  // `/examples/` is a group heading rather than a page, so the nav points at the
  // one page inside it that shows everything at once.
  { text: labels[3], link: `${localeBase(lang)}examples/overview` }
];

const vitePressI18nConfig: VitePressI18nOptions = {
  locales: supportLocales,
  debugPrint: false,
  rootLocale: defaultLocale,
  searchProvider: 'local',
  /**
   * What the library is, in one paragraph.
   *
   * Written here rather than read from a manifest: `packages/react/package.json`
   * and `packages/flutter/pubspec.yaml` each describe one package, and this site
   * documents both. Every other locale is a translation of the English one.
   */
  description: {
    ko: 'Material Design 3 사양에서 직접 옮기고, 사양이 멈춘 곳부터는 더 넓힌 React·Flutter 컴포넌트 라이브러리입니다. 사양이 정의한 컴포넌트는 기능을 더 넓혔고, 사양에 없는 차트와 데이터 테이블과 커맨드 팔레트를 더했습니다. 소스 색상 하나로 모든 색상 롤을 만들고, 같은 색이면 두 패키지에서 같은 스킴이 나옵니다. React 패키지는 Base UI와 Tailwind CSS v4 기반이고 CSS 커스텀 프로퍼티로 테마를 다룹니다. Flutter 패키지는 Flutter의 widgets 라이브러리만으로 만들었고 의존성이 없습니다.',
    en: 'A component library for React and Flutter, written from the Material Design 3 specification and extended past it — wider versions of the components it names, and the charts, data table and command palette it does not. One source colour derives every colour role, and the same colour gives the same scheme in both packages. The React package is built on Base UI and Tailwind CSS v4 and themed with CSS custom properties; the Flutter package is built on Flutter’s widgets library alone and has no dependencies.'
  },
  themeConfig: {
    ko: { nav: navFor('ko', ['가이드', '디자인', '컴포넌트', '예제']) },
    en: { nav: navFor('en', ['Guide', 'Design', 'Components', 'Examples']) }
  }
};

/* ---------------------------------------------------------------------------
 * Search engines
 *
 * Two things a documentation site gets wrong by default, and both of them are
 * per page rather than per site:
 *
 * - **Every page ships the same description.** VitePress falls back to the
 *   site's own whenever a page declares none, so every page carries one
 *   sentence between them and not one of them says what it is about. There is
 *   already a better sentence on nearly every page — the lede under the title,
 *   which is written to be exactly this — so it is read out of the source.
 * - **Nothing says the two locales are the same page.** Without `hreflang` a
 *   crawler has no reason to connect `/components/inputs/text-field` to its
 *   Korean counterpart, and treats them as two documents competing for one
 *   query.
 * ------------------------------------------------------------------------- */

/**
 * The BCP-47 tag the site itself declares for a locale — `en` → `en-US`.
 *
 * Read back off the resolved config rather than written out again, because
 * VitePress's own sitemap already emits `hreflang` from exactly these values.
 * Two spellings of the same locale across the two files is the one thing a
 * crawler reads as a contradiction.
 */
function langTagOf(siteData: SiteData, lang: string): string {
  return siteData.locales[lang === defaultLocale ? 'root' : lang]?.lang ?? lang;
}

/** `en/components/inputs/text-field.md` → `/components/inputs/text-field`. */
function pathOf(filePath: string): string {
  const [lang, ...rest] = filePath.split('/');
  const page = rest
    .join('/')
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '');

  return `${localeBase(lang)}${page}`;
}

/** Everything below the locale folder — the part two locales have in common. */
function pageOf(filePath: string): string {
  return filePath.split('/').slice(1).join('/');
}

/**
 * Inline Markdown and HTML dropped: a `<meta>` carries text and nothing else.
 *
 * An inline tag goes without a trace, so the comma after `<strong>…</strong>,`
 * stays against the word before it rather than a space away. A tag that ends a
 * line of text — a block element or a `<br>` — becomes a space instead, so the
 * words on either side of it do not run together.
 */
const BLOCK_TAG =
  /<\/?(?:address|article|aside|blockquote|br|dd|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul)\b[^>]*>/gi;

/** The entities a page writes, as the characters they stand for. */
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', quot: '"', amp: '&' };

function plainText(source: string): string {
  return source
    .replace(BLOCK_TAG, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/&(lt|gt|quot|amp);/g, (_, name: string) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();
}

/** Cut at a word boundary, to about what a result page will show whole. */
function clamp(text: string, limit = 160): string {
  if (text.length <= limit) {
    return text;
  }

  const cut = text.slice(0, limit);

  return `${cut.slice(0, cut.lastIndexOf(' ')).trimEnd()}…`;
}

/**
 * A page's own one-line summary.
 *
 * The lede is what a component page opens with, and it already says what the
 * component is and what it is for. The pages that have none — the guide — open
 * with the same thing written as prose, so their first paragraph stands in.
 *
 * A page that declares a `description` of its own is taken at its word first.
 * VitePress has already used that for the `<meta>` by the time anything here
 * runs, so it is only reached by `llms.txt` — and a page bothers to declare one
 * precisely when its own first paragraph is the wrong sentence. The changelog
 * is the whole of that category: its first paragraph is the newest release.
 */
function summaryOf(filePath: string): string | undefined {
  const file = resolve(srcDir, filePath);

  if (!existsSync(file)) {
    return undefined;
  }

  const source = readFileSync(file, 'utf8');
  const declared = source
    .match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]
    .match(/^description:\s*(.+)$/m)?.[1]
    // Quoted or not: YAML does not need them here, and a later edit that adds a
    // colon to the sentence will.
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2');

  if (declared) {
    return clamp(plainText(declared));
  }

  const lede = source.match(/<p class="mp-lede">([\s\S]*?)<\/p>/);

  if (lede) {
    return clamp(plainText(lede[1]));
  }

  // Frontmatter off, then the first block that is prose: not the title, not a
  // fenced example, not one of the Vue components a page is built out of.
  for (const block of source.replace(/^---\r?\n[\s\S]*?\r?\n---/, '').split(/\n\s*\n/)) {
    const trimmed = block.trim();

    if (!trimmed || /^(?:[#<:|>-]|```)/.test(trimmed)) {
      continue;
    }

    const text = plainText(trimmed);

    if (text) {
      return clamp(text);
    }
  }

  return undefined;
}

/** The locales that actually have this page — a mirror is not a guarantee. */
function localesWith(filePath: string): string[] {
  const page = pageOf(filePath);

  return supportLocales.filter((lang) => existsSync(resolve(srcDir, lang, page)));
}

/** What the package is, for the one page in each locale that is about it. */
function structuredData(description: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: 'Material Plus',
    description,
    url,
    image: `${siteUrl}/logo-large.png`,
    codeRepository: repoUrl,
    programmingLanguage: ['TypeScript', 'Dart'],
    runtimePlatform: ['React', 'Flutter'],
    license: 'https://opensource.org/licenses/MIT',
    author: { '@type': 'Organization', name: 'CDGet', url: 'https://cdget.com' },
    sameAs: [repoUrl, npmUrl, pubUrl]
  };
}

/**
 * The half of the metadata that is different on every page.
 *
 * Only runs at build time — `transformPageData` is what the dev server sees —
 * so the tags below are checked by reading a built page, not the preview.
 */
function transformHead({ pageData, siteData, title, description }: TransformContext): HeadConfig[] {
  const { filePath } = pageData;

  // A dynamic route, or the built-in 404: no source file, so no canonical URL
  // and nothing to point an alternate at.
  if (!filePath) {
    return [];
  }

  const lang = filePath.split('/')[0];
  const url = `${siteUrl}${pathOf(filePath)}`;
  const translations = localesWith(filePath);

  // Open Graph writes a BCP-47 tag with an underscore in it, and nothing else.
  const ogLocale = (of: string) => langTagOf(siteData, of).replace('-', '_');

  const head: HeadConfig[] = [
    // VitePress writes its own without escaping it, so a quote or a tag in a
    // page's summary would end the attribute early. One in the head replaces it.
    ['meta', { name: 'description', content: description }],
    ['link', { rel: 'canonical', href: url }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:locale', content: ogLocale(lang) }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }]
  ];

  for (const other of translations) {
    head.push([
      'link',
      {
        rel: 'alternate',
        hreflang: langTagOf(siteData, other),
        href: `${siteUrl}${pathOf(`${other}/${pageOf(filePath)}`)}`
      }
    ]);

    if (other !== lang) {
      head.push(['meta', { property: 'og:locale:alternate', content: ogLocale(other) }]);
    }
  }

  // Which one a crawler should serve to a reader it cannot place. The default
  // locale is the one that is served from `/`.
  if (translations.includes(defaultLocale)) {
    head.push([
      'link',
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: `${siteUrl}${pathOf(`${defaultLocale}/${pageOf(filePath)}`)}`
      }
    ]);
  }

  if (pageData.frontmatter.layout === 'home') {
    head.push([
      'script',
      { type: 'application/ld+json' },
      JSON.stringify(structuredData(description, url))
    ]);
  }

  return head;
}

/* ---------------------------------------------------------------------------
 * The framework switch, in the Markdown
 * ------------------------------------------------------------------------- */

/**
 * The words a heading's `id` is made from.
 *
 * `markdown-it-anchor` reads the plain text and the inline code of a heading and
 * nothing else, so a heading written as an `<Fw>` phrase, which is inline HTML,
 * would have no words at all: an empty `id`, a `#` link pointing at the top of
 * the page, and no entry in the outline. The phrase's default-framework variant
 * is read in its place, so `### <Fw react="onClick" flutter="onPressed" />` is
 * `#onclick` whichever framework the reader has chosen, and a link to it stays
 * put when they switch.
 */
const fwVariant = new RegExp(`<Fw\\b[^>]*\\b${DEFAULT_FRAMEWORK}="([^"]*)"`);

function headingText(tokens: { type: string; content: string }[]): string {
  return tokens
    .map((token) => {
      if (token.type === 'text' || token.type === 'code_inline') {
        return token.content;
      }

      return token.type === 'html_inline' ? (fwVariant.exec(token.content)?.[1] ?? '') : '';
    })
    .join('');
}

/**
 * `::: fw react` … `:::`, the block only one framework sees.
 *
 * Both frameworks' blocks are in the document and `theme/styles/framework.css`
 * displays one of them, which is what makes the switch instant and what keeps
 * the two halves from being two pages that drift apart. It also puts both in
 * the search index, so a reader looking up `onPressed` finds the button page
 * whichever framework they had selected.
 *
 * `::: fw react flutter` is a block both want and a third framework would not.
 * An id this site does not know is dropped rather than kept, so a typo hides
 * the block from everyone instead of showing it to everyone.
 */
function frameworkBlocks(md: MarkdownRenderer): void {
  md.use(container, 'fw', {
    validate: (params: string) => /^fw(\s+\S+)+$/.test(params.trim()),
    render(tokens: { nesting: number; info: string }[], index: number) {
      const token = tokens[index];

      if (token.nesting !== 1) {
        return '</div>\n';
      }

      const wanted = token.info
        .trim()
        .split(/\s+/)
        .slice(1)
        .filter((id) => FRAMEWORK_IDS.includes(id));

      return `<div class="mp-fw" data-fw="${wanted.join(' ')}">\n`;
    }
  });
}

// Ref: https://vitepress.dev/reference/site-config
const vitePressConfig: UserConfig = {
  title: 'Material Plus',
  lastUpdated: true,
  outDir: '../docs-dist',
  cleanUrls: true,
  metaChunk: true,
  /**
   * Heading ids that a Korean anchor can actually be written against.
   *
   * VitePress slugs a heading by running it through `NFKD` and dropping the
   * combining marks, which is how `Café` becomes `cafe`. Hangul has no combining
   * marks: `NFKD` splits every syllable into its jamo and they all survive, so
   * `모양` comes out as five code points that *look* like `모양` and are not the
   * two anybody types. Every Korean anchor written by hand in the Markdown was
   * therefore landing at the top of the page instead of at its heading — 47 of
   * them, and no way to tell by reading either the link or the id.
   *
   * Composing the result puts them back. `NFC` only undoes the canonical half of
   * `NFKD`, so the compatibility folding that slug relies on is untouched and
   * every id that has no Hangul in it is byte for byte what it was: `Café` is
   * still `cafe`, because the accent was deleted before this runs.
   *
   * The rest of the function is VitePress's own, repeated here because it is not
   * exported — `@mdit-vue/shared`'s `slugify`, as of VitePress 1.6.
   */
  markdown: {
    anchor: {
      slugify: (str: string) =>
        str
          .normalize('NFKD')
          .replace(/[\u0300-\u036F]/g, '')
          .replace(/[\u0000-\u001f]/g, '')
          .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'\u201c\u201d\u2018\u2019<>,.?/]+/g, '-')
          .replace(/-{2,}/g, '-')
          .replace(/^-+|-+$/g, '')
          .replace(/^(\d)/, '_$1')
          .toLowerCase()
          .normalize('NFC'),
      getTokensText: headingText
    },
    config(md: MarkdownRenderer) {
      frameworkBlocks(md);
    }
  },
  /**
   * `public/` holds files, not pages.
   *
   * VitePress copies that folder to the site root verbatim — and also compiles
   * every `.md` it finds anywhere under `srcDir`, `public/` included. So the
   * note next to the sample images, which tells a contributor what size a
   * portrait is, was being built as a page, listed in the sitemap, and given a
   * locale switcher pointing at a Korean copy that does not exist.
   */
  srcExclude: ['public/**'],
  /**
   * The default locale is served from `/`, not from `/{lang}/`.
   *
   * This has to agree with two other things or every sidebar link 404s:
   * `vitepress-i18n` puts the root locale in `locales.root` (no path prefix),
   * and `vitepress-sidebar` is told to resolve its links against `/`. The
   * rewrite is what actually moves `docs/{defaultLocale}/**` there. Every other
   * locale keeps its folder as its prefix — `docs/ko/guide/x.md` at
   * `/ko/guide/x`. Switching `defaultLocale` swings all three together.
   */
  rewrites: {
    [`${defaultLocale}/:rest*`]: ':rest*'
  },
  head: [
    // Material's baseline primary, as a literal: a `<meta>` cannot read a theme
    // object, and this is the one place in the site that has to repeat one.
    ['meta', { name: 'theme-color', content: '#1976d2' }],
    /*
     * Two icons, both with their real size declared.
     *
     * The `.ico` is 16×16 and nothing more, which is the one size a browser can
     * always fall back to and the wrong one for a tab on a hidpi screen or for
     * a bookmark tile. Declaring that size honestly is what lets the browser
     * reach past it to the 72×72 PNG when it wants something bigger; a bare
     * `sizes="any"` on the `.ico` would tell it the opposite.
     */
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '16x16' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png', sizes: '72x72' }],
    // The half of the metadata that is the same on every page. The other half —
    // the canonical URL, the title, the description, the locale alternates — is
    // per page and lives in `transformHead`.
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Material Plus' }],
    /*
     * The share card is the mark itself, so the card is the small square kind.
     * `summary_large_image` would letterbox a square logo into a 2:1 banner with
     * two wide bars of nothing beside it — that layout wants artwork drawn for
     * it, not a mark stretched to fit. The dimensions are declared so a crawler
     * can lay the card out before the image has finished downloading, and they
     * are the file's own: `docs/public/logo-large.png` is 512 square, and a
     * declared size that disagrees with the image is worse than none — the
     * crawler reserves the wrong box and the card reflows when the file lands.
     */
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { property: 'og:image', content: `${siteUrl}/logo-large.png` }],
    ['meta', { property: 'og:image:type', content: 'image/png' }],
    ['meta', { property: 'og:image:width', content: '512' }],
    ['meta', { property: 'og:image:height', content: '512' }],
    ['meta', { property: 'og:image:alt', content: 'Material Plus' }],
    ['meta', { name: 'twitter:image', content: `${siteUrl}/logo-large.png` }],
    ['meta', { name: 'twitter:image:alt', content: 'Material Plus' }],
    // Which framework's half of every page is displayed, applied to `<html>`
    // before the first paint. See `data/frameworks.ts`.
    ['script', {}, FRAMEWORK_HEAD_SCRIPT]
  ],
  sitemap: {
    hostname: packageJson.homepage
  },
  /**
   * `robots.txt`, `llms.txt` and the stubs at the addresses pages used to have.
   *
   * `robots.txt` exists to name the sitemap, and the sitemap's own URL is
   * already derived from `package.json`. A copy of that host sitting in
   * `public/` would be one more place to forget when the site moves — and a
   * robots file pointing at a sitemap that is not there is worse than no robots
   * file. `llms.txt` is generated for a longer version of the same reason; the
   * section at the foot of this file has it.
   */
  async buildEnd({ outDir }) {
    const interpolations = interpolationsInProse();

    if (interpolations.length > 0) {
      throw new Error(
        `Vue reads these as interpolations rather than as text, so the page ships without them. ` +
          `Write the prop out in words instead — a \`min\` on \`yAxis\`, not \`yAxis={{ min }}\`:\n` +
          interpolations.map((one) => `  ${one}`).join('\n')
      );
    }

    const containers = misplacedContainers();

    if (containers.length > 0) {
      throw new Error(
        `These containers do not open or close where the page means them to, so one ` +
          `framework's half of the page swallows what follows it or never closes:\n` +
          containers.map((one) => `  ${one}`).join('\n')
      );
    }

    await writeFile(
      resolve(outDir, 'robots.txt'),
      `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    );
    await writeLlmsTxt(outDir);
    await writeMovedPages(outDir);
  },
  /**
   * A description that is about this page rather than about the library.
   *
   * Runs in the dev server as well as in the build, which is what makes it the
   * right place for the description — `transformHead` would have to repeat the
   * fallback chain VitePress already applies to `pageData.description`, and
   * would only be right in a production build.
   */
  transformPageData(pageData) {
    if (!pageData.description && pageData.filePath) {
      pageData.description = summaryOf(pageData.filePath) ?? '';
    }
  },
  transformHead,
  /**
   * The docs render the real components, and the components are React. Every
   * live preview is a React island mounted by `theme/components/Demo.vue`, so
   * the site's Vite pipeline needs three things Vue alone does not give it: the
   * React plugin for the `.tsx` demos, an alias so those demos can
   * `import { MPTextField } from 'material-plus-ui'` exactly as a consumer would,
   * and the repository's PostCSS config so Tailwind compiles the classes the
   * library ships.
   */
  vite: {
    // Cast because VitePress 1.x ships its own copy of Vite: its `Plugin` type
    // is a different instance of the same shape from the one the React plugin
    // is built against, so the two are structurally identical and nominally
    // incompatible. Drops when VitePress and the repo share one Vite.
    plugins: [ReactPlugin() as never],
    resolve: {
      /*
       * One copy of each, the docs' own. The components are read from
       * `packages/react/src`, and a module there resolves its imports from
       * `packages/react/node_modules` first, which holds a React of its own: two
       * Reacts in one page is two renderers, and the first hook a component
       * calls throws. Pinning them here makes every import land on the copy in
       * `docs/node_modules`, whichever directory asked for it.
       */
      dedupe: ['react', 'react-dom', '@base-ui/react', 'lucide-react', 'highlight.js'],
      alias: [
        // Anchored, so `material-plus-ui/styles.css` is not rewritten into the
        // barrel too. Pointing at the source rather than `dist/` is what lets a
        // component edit show up in the docs without a rebuild.
        {
          find: /^material-plus-ui$/,
          replacement: resolve(rootDir, 'packages/react/src/index.ts')
        },
        // The translations, which the package exports separately and no
        // component imports — see `src/locales/index.ts`. Anchored for the same
        // reason as above, and pointed at the source for the same reason.
        {
          find: /^material-plus-ui\/locales$/,
          replacement: resolve(rootDir, 'packages/react/src/locales/index.ts')
        }
      ]
    },
    css: {
      // VitePress's Vite root is `docs/`, and so is the `postcss.config.mjs`
      // that runs Tailwind over the components' classes.
      postcss: srcDir
    },
    optimizeDeps: {
      // Every one of these is only ever reached through a dynamic import inside
      // a demo, so Vite would otherwise discover them mid-session and force a
      // reload. `react/jsx-dev-runtime` is what the demos' JSX compiles to.
      include: [
        'react',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        '@base-ui/react/accordion',
        '@base-ui/react/collapsible',
        '@base-ui/react/combobox',
        '@base-ui/react/context-menu',
        '@base-ui/react/dialog',
        '@base-ui/react/field',
        '@base-ui/react/menu',
        '@base-ui/react/otp-field',
        '@base-ui/react/popover',
        '@base-ui/react/progress',
        '@base-ui/react/toast',
        '@base-ui/react/tooltip',
        '@base-ui/react/use-render',
        'lucide-react'
      ]
    },
    server: {
      fs: {
        /*
         * The components live in a sibling package.
         *
         * Vite's file-system allow-list defaults to the nearest workspace root,
         * which since `docs/` gained a `package.json` of its own is this folder,
         * so the dev server refuses every import of `packages/react/src/**`.
         * Opening the repository root is the access the single-package layout
         * had. The build reads files directly and was never affected.
         */
        allow: [rootDir]
      },
      warmup: {
        // The library is behind a dynamic import too, so the dev server would
        // not transform a single file of it until the first preview asks.
        clientFiles: [glob('packages/react/src/**/*.{ts,tsx}')]
      }
    }
  },
  themeConfig: {
    /**
     * The navigation bar mark, beside the site title rather than instead of it.
     *
     * Rendered by the default theme as an `<img>` at `--vp-nav-logo-height`,
     * 24px — so the 72×72 file is a 3× source and stays sharp on any screen it
     * lands on. It is an `<img>` and not an inline SVG, which is why there is
     * no dark variant: `currentColor` cannot reach inside one, and the mark
     * reads on both themes on its own.
     */
    logo: '/logo.png',
    /**
     * `h2` and `h3`, nested.
     *
     * A component page is one `h2` — Examples — with a dozen `h3`s under it,
     * one per prop. At the default depth the outline lists four words for a
     * page that is many screens long, and the thing a reader came for, the prop
     * they are looking up, is never in it.
     *
     * Only `level` is set: `vitepress-i18n` puts the localised `label` on each
     * locale's own `themeConfig`, and its merge is deep, so the two survive
     * together.
     */
    outline: { level: [2, 3] },
    editLink: {
      pattern: editLinkPattern
    },
    // One per place the library is published, plus the source.
    socialLinks: [
      { icon: 'npm', link: npmUrl },
      { icon: { svg: dartIcon }, link: pubUrl, ariaLabel: 'pub.dev' },
      { icon: 'github', link: repoUrl }
    ],
    footer: {
      message: 'Released under the MIT License',
      copyright: '© <a href="https://cdget.com">CDGet</a>'
    }
  }
};

/* ---------------------------------------------------------------------------
 * Sidebar post-processing
 *
 * `vitepress-sidebar` derives the menu from the folder tree, which gets two
 * things wrong for this site — and neither can be fixed by moving files around
 * without also changing a URL. So the generated tree is reshaped here instead,
 * once, for every locale.
 * ------------------------------------------------------------------------- */

interface GeneratedSidebarItem {
  text?: string;
  link?: string;
  items?: GeneratedSidebarItem[];
  collapsed?: boolean;
}

/**
 * A hook is written the way it is imported, which is not how a sentence starts.
 *
 * `capitalizeFirst` is what names the folder groups — the tree has `display/`
 * and `feedback/` in it and the sidebar wants *Display* and *Feedback* — and it
 * cannot tell a folder from a page, so `useMPConfirm` came out as
 * `UseMPConfirm`. That is not the name of anything: it is not what the
 * frontmatter says, not what the page's own heading says, and not what a reader
 * would type. Turning the option off would cost every group its name, so the
 * one shape it gets wrong is put back here.
 */
function restoreHookCase(text: string | undefined): string | undefined {
  return text?.replace(/^Use(?=MP[A-Z])/, 'use');
}

/**
 * `useFolderLinkFromIndexFile` points a folder at `components/index.md`, which
 * VitePress resolves to `/components/index` — a URL that only works because the
 * SPA router is forgiving about it. The canonical one, and the only one a
 * static host serves directly, is `/components/`.
 *
 * `collapsed` goes at the same time: VitePress draws the expand/collapse caret
 * for any item where `collapsed != null`, so the only way to have permanently
 * open groups with no toggle is for the key to be absent entirely.
 */
function cleanUpItems<T extends GeneratedSidebarItem>(items: T[]): T[] {
  return items.map((item) => {
    const cleaned = {
      ...item,
      ...(item.text ? { text: restoreHookCase(item.text) } : {}),
      ...(item.link ? { link: item.link.replace(/(^|\/)index\.md$/, '$1') } : {}),
      ...(item.items ? { items: cleanUpItems(item.items) } : {})
    };

    delete cleaned.collapsed;

    return cleaned;
  });
}

/** The first link anywhere in a subtree — how a group is identified below. */
function firstLink(item: GeneratedSidebarItem): string | undefined {
  return item.link ?? item.items?.map(firstLink).find(Boolean);
}

const startsWith = (prefix: string) => (item: GeneratedSidebarItem) =>
  firstLink(item)?.startsWith(prefix) ?? false;

/** Every page in a subtree, with the folder headings above them dropped. */
function flattenItems<T extends GeneratedSidebarItem>(items: T[]): T[] {
  return items.flatMap((item) => (item.items?.length ? flattenItems(item.items as T[]) : [item]));
}

/** By label, so a flat list of components can be scanned for a name. */
function byText(a: GeneratedSidebarItem, b: GeneratedSidebarItem): number {
  return (a.text ?? '').localeCompare(b.text ?? '');
}

/**
 * The component groups that come after the alphabetical run, in this order.
 *
 * The run itself is the four categories a component falls into — Display,
 * Feedback, Inputs, Layout — and sorting those by name is right because a
 * reader looking for one has a word in mind. These three are not that, and each
 * would land somewhere unhelpful in the middle of the run:
 *
 * - `charts/` is nine components the specification does not name — a family
 *   rather than a category, and one a reader wants all of or none of.
 *   Alphabetically it would *open* the list, putting the thing furthest from
 *   Material Design 3 in front of the button and the text field.
 * - `transitions/` is seventeen ways of moving one element. They are the
 *   library's own additions too, and a reader scanning for a control has no
 *   reason to walk past them on the way.
 * - `hooks/` holds no components at all. It is the library without the markup,
 *   so it comes last of everything.
 *
 * Charts before transitions: a chart is a component somebody goes looking for,
 * and a transition is one they reach for once the page already works.
 *
 * Named by folder rather than by label, because the label is translated and the
 * folder is not.
 */
const GROUP_TAIL = ['charts', 'transitions', 'hooks'];

/** `0` for the alphabetical run, then one rank per pinned group. */
function groupRank(item: GeneratedSidebarItem): number {
  const folder = firstLink(item)?.match(/(?:^|\/)components\/([^/]+)\//)?.[1] ?? '';
  const pinned = GROUP_TAIL.indexOf(folder);

  return pinned === -1 ? 0 : pinned + 1;
}

/**
 * Guide, Components, Discover more — with the component groups kept as headings
 * inside Components.
 *
 * None of the three moves below can be stated by the folder tree:
 *
 * - **The index page becomes an entry rather than the heading's link.** Left to
 *   the generator, `/components/` is only reachable by clicking the word
 *   "Components" above the menu, which does not look like a link and is easy to
 *   miss. It becomes a row of its own and the heading above it stops being
 *   clickable.
 * - **Examples moves inside Components, above the categories.** Its pages keep
 *   their own top-level URLs (`/examples/*`) but read as the way into the
 *   component documentation: whole screens first, then the parts they are built
 *   from. A group nested in the menu and not in the filesystem is exactly the
 *   case a generated sidebar has no way to state. It is also the one subgroup
 *   that is *not* flattened or re-sorted — its four pages are screens rather
 *   than components, and the order they are read in is the order they are
 *   written in.
 * - **The component groups stay, but their contents are flattened.** The groups
 *   are what say that a text field is an input and an icon is display; what is
 *   flattened is only what is *inside* a group, so that a page does not sit one
 *   level deeper than its group the day a folder gains a subfolder.
 */
function arrangeSidebar<T extends GeneratedSidebarItem>(items: T[], lang: string): T[] {
  const labels = groupLabels[lang] ?? groupLabels[defaultLocale];

  const guide = items.find(startsWith('guide/'));
  const design = items.find(startsWith('design/'));
  const components = items.find(startsWith('components/'));
  const examples = items.find(startsWith('examples/'));
  const changelog = items.find(startsWith('changelog'));
  const browserSupport = items.find(startsWith('browser-support'));

  // The folder is `design/` in every locale, so the generator can only ever
  // capitalise it into the English word. The label is named here instead, the
  // same way the two groups below are.
  if (design) {
    design.text = labels.design;
  }

  if (components) {
    // A child with children of its own is a group folder; a child with only a
    // link is a page sitting loose in `components/`, which stays where it is.
    const children = components.items ?? [];
    const groups = children.filter((item) => item.items?.length) as T[];
    const loose = children.filter((item) => !item.items?.length) as T[];

    for (const group of groups) {
      group.items = flattenItems(group.items ?? []).sort(byText);
    }
    groups.sort((a, b) => groupRank(a) - groupRank(b) || byText(a, b));

    const overview = components.link
      ? ({ text: labels.overview, link: components.link } as unknown as T)
      : undefined;
    delete components.link;

    components.items = [
      ...([overview].filter(Boolean) as T[]),
      ...(examples ? [examples as T] : []),
      ...loose,
      ...groups
    ];
  }

  // The folder is `examples/` in every locale, so — like `design/` above — the
  // generator can only ever capitalise it into the English word.
  if (examples) {
    examples.text = labels.examples;
  }

  // A loose page has no group of its own, so it is given one — the place
  // anything that is neither a guide nor a component ends up. The order here is
  // the order in the menu.
  const loosePages = [changelog, browserSupport].filter(Boolean) as T[];
  const more = loosePages.length
    ? ({ text: labels.more, items: loosePages } as unknown as T)
    : undefined;

  const moved = new Set(
    [guide, design, components, examples, changelog, browserSupport].filter(Boolean)
  );

  return [
    ...([guide, design, components, more].filter(Boolean) as T[]),
    ...items.filter((item) => !moved.has(item))
  ];
}

const config = withSidebar(withI18n(vitePressConfig, vitePressI18nConfig), vitePressSidebarConfig);

/**
 * The site's `head`, un-copied out of every locale.
 *
 * `vitepress-i18n` appends the whole site `head` to each locale's own, and
 * VitePress then merges site and locale heads back together — but its merge
 * only deduplicates `meta`, matching on the tag's first attribute. A `meta`
 * therefore survives the round trip once and a `link` survives it twice, which
 * is two `rel="icon"` tags on every page of the site.
 *
 * Nothing in `head` above is per locale, so the copies are what goes rather
 * than the merge being worked around. Anything a locale genuinely added for
 * itself is left where it is.
 */
const siteHeadTags = new Set((vitePressConfig.head ?? []).map((tag) => JSON.stringify(tag)));

for (const locale of Object.values(config.locales ?? {})) {
  if (!locale?.head) {
    continue;
  }

  locale.head = locale.head.filter((tag) => !siteHeadTags.has(JSON.stringify(tag)));

  if (locale.head.length === 0) {
    delete locale.head;
  }
}

const sidebar = config.themeConfig?.sidebar as
  Record<string, { items?: GeneratedSidebarItem[] } | GeneratedSidebarItem[]> | undefined;

if (sidebar) {
  for (const [path, group] of Object.entries(sidebar)) {
    // `/` is the default locale and `/{lang}/` is every other one — the same
    // mapping `localeBase` makes, read back the other way.
    const lang = path === '/' ? defaultLocale : path.replaceAll('/', '');

    if (Array.isArray(group)) {
      sidebar[path] = arrangeSidebar(cleanUpItems(group), lang);
    } else if (group?.items) {
      group.items = arrangeSidebar(cleanUpItems(group.items), lang);
    }
  }
}

/* ---------------------------------------------------------------------------
 * llms.txt
 *
 * The site's table of contents, written for a language model rather than for a
 * reader: one Markdown file per locale — `/llms.txt` and `/ko/llms.txt` — that
 * names every page, links it, and gives the one sentence saying what it is
 * about. A model asked about this library reads that instead of guessing, and
 * guessing is what produces a prop this package does not have.
 *
 * It is generated from the arranged sidebar, which is the only structure here
 * that already knows the reading order, the titles and the links at once — and
 * it is generated for the reason the changelog page is: a hand-kept list of
 * sixty pages goes wrong the first week nobody remembers to touch it, and goes
 * wrong in the way that is hardest to notice, a component whose page still
 * loads under a name it no longer has.
 *
 * Ref: https://llmstxt.org
 * ------------------------------------------------------------------------- */

/**
 * What is worth knowing before opening any of the pages, per locale.
 *
 * The blockquote under the title is the site's own description, so this is the
 * next thing down: how the package is installed and set up, which is what a
 * model is asked for before it is asked for a component. Every claim here is
 * one the Getting started page makes at length.
 */
const llmsPreamble: Record<string, string[]> = {
  en: [
    'Two packages, one set of component names: `material-plus-ui` for React on npm, and `material_plus_ui` for Flutter on pub.dev.',
    'React: install with `npm install material-plus-ui`. ESM only, TypeScript declarations included.',
    'React peer dependencies: `@base-ui/react` 1, and `react` with `react-dom` 18 or 19. `lucide-react` ships inside the package.',
    'React setup is one stylesheet import — `material-plus-ui/styles.css`, or `material-plus-ui/tailwind.css` in a project already running Tailwind CSS v4 — and there is no provider to wrap the tree in.',
    "React: every component is a named export from the package root and carries an `MP` prefix: `import { MPTextField } from 'material-plus-ui'`.",
    'React theming is plain CSS custom properties. `--mp-source-color` derives every colour role; `data-mp-scheme` selects light or dark and `data-mp-shape` moves the corner scale.',
    'Flutter: install with `flutter pub add material_plus_ui`. Requires Flutter 3.41 or newer (Dart 3.11). No dependencies, no assets, and no provider to wrap the app in.',
    "Flutter: `import 'package:material_plus_ui/material_plus_ui.dart';` brings in every widget, with the same `MP` prefix: `MPButton(onPressed: save, child: const Text('Save'))`.",
    'Flutter theming is a widget: `MPTheme(sourceColor: ..., brightness: ..., shapes: ..., child: ...)` themes the subtree under it. With no theme the colours follow `MediaQuery.platformBrightness`.',
    "Each component page below carries that component's props table for each package that has it, so it is the page to read before writing a prop or parameter name."
  ],
  ko: [
    '패키지는 둘이고 컴포넌트 이름은 같습니다. React는 npm의 `material-plus-ui`, Flutter는 pub.dev의 `material_plus_ui`입니다.',
    'React 설치는 `npm install material-plus-ui`. ESM 전용이며 타입 선언이 함께 들어 있습니다.',
    'React의 피어 의존성은 `@base-ui/react` 1과 `react`·`react-dom` 18 또는 19입니다. `lucide-react`는 패키지에 포함되어 있습니다.',
    'React 설정은 스타일시트 한 줄이 전부입니다 — `material-plus-ui/styles.css`, 이미 Tailwind CSS v4를 쓰는 프로젝트라면 `material-plus-ui/tailwind.css`. 트리를 감싸는 프로바이더는 없습니다.',
    "React의 모든 컴포넌트는 패키지 루트에서 `MP` 접두사가 붙은 이름으로 내보냅니다: `import { MPTextField } from 'material-plus-ui'`.",
    'React의 테마는 CSS 커스텀 프로퍼티입니다. `--mp-source-color` 하나로 모든 색 역할이 파생되고, `data-mp-scheme`가 라이트/다크를, `data-mp-shape`가 모서리 스케일을 바꿉니다.',
    'Flutter 설치는 `flutter pub add material_plus_ui`. Flutter 3.41(Dart 3.11) 이상이 필요합니다. 의존성도, 에셋도, 앱을 감쌀 프로바이더도 없습니다.',
    "Flutter는 `import 'package:material_plus_ui/material_plus_ui.dart';` 한 줄로 모든 위젯을 가져오며, 이름에 같은 `MP` 접두사가 붙습니다: `MPButton(onPressed: save, child: const Text('Save'))`.",
    'Flutter의 테마는 위젯입니다. `MPTheme(sourceColor: ..., brightness: ..., shapes: ..., child: ...)`이 그 아래 서브트리에 테마를 적용합니다. 테마가 없으면 색은 `MediaQuery.platformBrightness`를 따릅니다.',
    '아래 각 컴포넌트 문서에는 그 컴포넌트가 있는 패키지마다 props 표가 있습니다. prop이나 파라미터 이름을 쓰기 전에 읽어야 할 페이지입니다.'
  ]
};

/** The notes on the links that are not pages of this site. */
const llmsLinkNotes: Record<string, { locale: string; repo: string; npm: string; pub: string }> = {
  en: {
    locale: 'The same documentation in another language.',
    repo: 'The source of every component, its tests, and the issue tracker.',
    npm: 'The published React package.',
    pub: 'The published Flutter package.'
  },
  ko: {
    locale: '같은 문서의 다른 언어판입니다.',
    repo: '모든 컴포넌트의 소스와 테스트, 이슈 트래커입니다.',
    npm: '배포된 React 패키지입니다.',
    pub: '배포된 Flutter 패키지입니다.'
  }
};

/** How each locale names itself — the label a link to it should carry. */
const localeNames: Record<string, string> = {
  en: 'English',
  ko: '한국어'
};

/** The arranged top-level groups for a locale, whichever shape they came in. */
function sidebarFor(lang: string): GeneratedSidebarItem[] {
  const group = sidebar?.[localeBase(lang)];

  if (!group) {
    return [];
  }

  return Array.isArray(group) ? group : (group.items ?? []);
}

/**
 * `components/` → `en/components/index.md` — `pathOf` read the other way.
 *
 * Sidebar links are relative to their group's base, which is `localeBase(lang)`
 * itself, so the locale folder is prepended rather than stripped.
 */
function sourceOf(link: string, lang: string): string {
  return `${lang}/${link.endsWith('/') || link === '' ? `${link}index.md` : `${link}.md`}`;
}

/** One row: the page's own title, its absolute URL, and its own summary. */
function llmsRow(item: GeneratedSidebarItem, lang: string): string | undefined {
  if (!item.link) {
    return undefined;
  }

  // The same sentence `transformPageData` puts in the page's `<meta>`. A page
  // that has none — nothing but a title and a table — is still worth listing.
  const summary = summaryOf(sourceOf(item.link, lang));

  return `- [${item.text}](${siteUrl}${localeBase(lang)}${item.link})${summary ? `: ${summary}` : ''}`;
}

/**
 * A sidebar group as one `##` section, and its subgroups as sections of their
 * own beneath it.
 *
 * The format's sections are flat, so `Components` and its four categories
 * cannot nest — but the category is worth keeping, because "what does this
 * library have for inputs" is a real question and the answer to it is a
 * heading. So a subgroup takes its parent's name as a prefix.
 */
function llmsSection(group: GeneratedSidebarItem, lang: string, title: string): string[] {
  const items = group.items ?? [];
  const pages = items.filter((item) => item.link && !item.items?.length);
  const subgroups = items.filter((item) => item.items?.length);
  const rows = pages.map((page) => llmsRow(page, lang)).filter(Boolean) as string[];

  return [
    ...(rows.length ? [`## ${title}`, '', ...rows, ''] : []),
    ...subgroups.flatMap((subgroup) => llmsSection(subgroup, lang, `${title}: ${subgroup.text}`))
  ];
}

/** One locale's whole file. */
function llmsTxt(lang: string): string {
  const preamble = llmsPreamble[lang] ?? llmsPreamble[defaultLocale];
  const notes = llmsLinkNotes[lang] ?? llmsLinkNotes[defaultLocale];
  const description = vitePressI18nConfig.description?.[lang] ?? packageJson.description;
  const groups = sidebarFor(lang);

  /*
   * `Optional` is the one heading the format gives a meaning to: everything
   * under it may be skipped when there is not enough context for all of it. The
   * changelog is exactly that — long, and not what anyone came here to read —
   * so it is taken out of its group and listed there, together with the links
   * that leave the site. The rest of its group keeps a section of its own:
   * which browsers the library runs in is a question a model does get asked.
   * The word stays English in every locale because it is read by the consumer,
   * not by a person.
   */
  const isChangelog = startsWith('changelog');
  const optional = groups.flatMap((group) => (group.items ?? []).filter(isChangelog));
  const sections = groups.map((group) => ({
    ...group,
    items: group.items?.filter((item) => !isChangelog(item))
  }));

  return [
    `# ${vitePressConfig.title}`,
    '',
    `> ${description}`,
    '',
    ...preamble.map((line) => `- ${line}`),
    '',
    ...sections.flatMap((group) => llmsSection(group, lang, group.text ?? '')),
    '## Optional',
    '',
    ...(optional.map((item) => llmsRow(item, lang)).filter(Boolean) as string[]),
    ...supportLocales
      .filter((other) => other !== lang)
      .map(
        (other) =>
          `- [${localeNames[other] ?? other}](${siteUrl}${localeBase(other)}llms.txt): ${notes.locale}`
      ),
    `- [GitHub](${repoUrl}): ${notes.repo}`,
    `- [npm](${npmUrl}): ${notes.npm}`,
    `- [pub.dev](${pubUrl}): ${notes.pub}`,
    ''
  ].join('\n');
}

/**
 * Pages that used to answer at another address.
 *
 * The site is GitHub Pages, which serves files and nothing else: there is no
 * server to answer 301, and a page that moves simply stops existing at the
 * address anybody had bookmarked or linked. So a stub is written where the page
 * used to be.
 *
 * It is a meta refresh with a `canonical` beside it, which is the pair a static
 * host has. A crawler reads a zero-second refresh as the permanent move it is
 * and follows the canonical to the one copy; a reader is taken there before they
 * notice, and the link in the body is what they get if their browser refuses.
 * `noindex` is deliberately **not** on it — a page that says both "do not index
 * me" and "the real one is over there" has told a crawler two things.
 *
 * Keyed on the path without a locale. Both locales get a stub, because both had
 * the page.
 *
 * Entries here are permanent. A redirect that is deleted once "enough time has
 * passed" is a link rot with a timer on it, and these cost a few hundred bytes.
 */
const MOVED_PAGES: Record<string, string> = {
  // `useMPConfirm` is a hook rather than a component, and hooks have their own
  // group now.
  '/components/feedback/confirm': '/components/hooks/confirm',
  // And the nine charts left Display for a group of their own.
  '/components/display/area-chart': '/components/charts/area-chart',
  '/components/display/bar-chart': '/components/charts/bar-chart',
  '/components/display/gauge-chart': '/components/charts/gauge-chart',
  '/components/display/heatmap-chart': '/components/charts/heatmap-chart',
  '/components/display/line-chart': '/components/charts/line-chart',
  '/components/display/pie-chart': '/components/charts/pie-chart',
  '/components/display/scatter-chart': '/components/charts/scatter-chart',
  '/components/display/sparkline': '/components/charts/sparkline',
  '/components/display/timeline-chart': '/components/charts/timeline-chart',
  // And Motion became Transitions, which is what these seventeen actually are.
  '/components/motion/animate-appear': '/components/transitions/animate-appear',
  '/components/motion/animate-blink': '/components/transitions/animate-blink',
  '/components/motion/animate-counter': '/components/transitions/animate-counter',
  '/components/motion/animate-fade': '/components/transitions/animate-fade',
  '/components/motion/animate-float': '/components/transitions/animate-float',
  '/components/motion/animate-grow': '/components/transitions/animate-grow',
  '/components/motion/animate-headline': '/components/transitions/animate-headline',
  '/components/motion/animate-lighting': '/components/transitions/animate-lighting',
  '/components/motion/animate-marquee': '/components/transitions/animate-marquee',
  '/components/motion/animate-reveal': '/components/transitions/animate-reveal',
  '/components/motion/animate-rotate': '/components/transitions/animate-rotate',
  '/components/motion/animate-scramble': '/components/transitions/animate-scramble',
  '/components/motion/animate-shake': '/components/transitions/animate-shake',
  '/components/motion/animate-slide': '/components/transitions/animate-slide',
  '/components/motion/animate-split': '/components/transitions/animate-split',
  '/components/motion/animate-typing': '/components/transitions/animate-typing',
  '/components/motion/animate-zoom': '/components/transitions/animate-zoom'
};

/* ------------------------------------------------- prose Vue would evaluate */

/**
 * Every `:::` container that will not open or close where the page means it to.
 *
 * Half of nearly every page is inside `::: fw react` or `::: fw flutter`, and
 * three mistakes break one without failing the build:
 *
 * - **A container inside another with the same number of colons.**
 *   `markdown-it-container` closes the outer one at the inner one's closing
 *   fence, because it looks for the first fence long enough rather than for the
 *   matching one. The outer block needs one more colon.
 * - **A fence on the same line as prose.** Prettier joins a fence to the
 *   paragraph it touches when there is no blank line between them, and
 *   `text ::: fw react` is text.
 * - **A page whose containers do not balance**, which is what either of the two
 *   above leaves behind.
 */
function misplacedContainers(): string[] {
  const found: string[] = [];
  const container = /^(:{3,})\s*(\S.*)?$/;
  const names = 'fw|tip|warning|info|danger|details|v-pre';
  const gluedAfter = new RegExp(`\\S\\s+:{3,}\\s*(?:(?:${names})\\b.*)?$`);
  const gluedBefore = new RegExp(`^:{3,}\\s+(?!(?:${names})\\b)\\S`);

  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);

      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
          walk(path);
        }
      } else if (entry.name.endsWith('.md') && entry.name !== 'changelog.md') {
        const where = path.slice(rootDir.length + 1);
        const open: { colons: number; line: number }[] = [];
        let fence: string | null = null;

        readFileSync(path, 'utf8')
          .split('\n')
          .forEach((line, index) => {
            const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1]?.[0];

            if (marker) {
              fence = fence === null ? marker : fence === marker ? null : fence;

              return;
            }

            if (fence !== null) {
              return;
            }

            if (gluedAfter.test(line) || gluedBefore.test(line)) {
              found.push(`${where}:${index + 1}  a fence shares its line with prose`);

              return;
            }

            const match = container.exec(line);

            if (!match) {
              return;
            }

            const colons = match[1].length;

            if (match[2]) {
              const outer = open.at(-1);

              if (outer && outer.colons <= colons) {
                found.push(
                  `${where}:${index + 1}  opens inside the container from line ${outer.line} ` +
                    'with as many colons; give the outer one more'
                );
              }

              open.push({ colons, line: index + 1 });
            } else if (open.pop() === undefined) {
              found.push(`${where}:${index + 1}  closes a container that was never opened`);
            }
          });

        for (const left of open) {
          found.push(`${where}:${left.line}  opens a container that is never closed`);
        }
      }
    }
  };

  walk(srcDir);

  return found;
}

/**
 * Prose that Vue reads as an interpolation instead of as text.
 *
 * A page here is a Vue template, and `{{ … }}` is a mustache wherever it
 * appears in one — inside an inline code span included. So a sentence writing
 * out a prop, `` `yAxis={{ min }}` ``, does not say what it looks like it says:
 * Vue compiles the braces, finds no `min` to evaluate, and renders the line as
 * `yAxis=` with nothing after it. The build succeeds and the sentence is gone.
 *
 * The loud half of this needs no guard. An expression Vue cannot parse — an
 * object with a nested array, say — fails the build with a message naming the
 * file, which is how the two that survived here for a release were finally
 * found. It is the half that *does* parse that ships: every one of those is a
 * page quietly missing a phrase.
 *
 * So the braces are looked for in the source instead. Fenced code is skipped
 * because VitePress marks it `v-pre`, and the generated changelog is skipped
 * because `copy-changelog.mjs` puts `v-pre` on the whole page — a changelog for
 * a React library writes JSX, and JSX writes `{{`.
 *
 * The fix is never to escape them. Write the prop the way the rest of the
 * documentation writes one: a `min` on `yAxis`, `sort: 'value'` on `tooltip`.
 */
function interpolationsInProse(): string[] {
  const found: string[] = [];

  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);

      if (entry.isDirectory()) {
        // The site has its own `package.json`, so its dependencies sit beside
        // the pages. Their READMEs are not pages, and neither is anything under
        // a dot-directory such as `.vitepress/cache`.
        if (entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
          walk(path);
        }
      } else if (entry.name.endsWith('.md') && entry.name !== 'changelog.md') {
        let fence: string | null = null;

        readFileSync(path, 'utf8')
          .split('\n')
          .forEach((line, index) => {
            const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1]?.[0];

            if (marker) {
              // A fence closes only on its own character, so a `~~~` inside a
              // ``` block is content rather than the end of it.
              fence = fence === null ? marker : fence === marker ? null : fence;
            } else if (fence === null && line.includes('{{')) {
              found.push(`${path.slice(rootDir.length + 1)}:${index + 1}  ${line.trim()}`);
            }
          });
      }
    }
  };

  walk(srcDir);

  return found;
}

/** The stub itself. `to` is site-absolute; the canonical needs the whole URL. */
function movedPage(to: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Moved</title>
    <link rel="canonical" href="${siteUrl}${to}" />
    <meta http-equiv="refresh" content="0; url=${to}" />
  </head>
  <body>
    <p>This page has moved to <a href="${to}">${to}</a>.</p>
  </body>
</html>
`;
}

async function writeMovedPages(outDir: string): Promise<void> {
  await Promise.all(
    supportLocales.flatMap((lang) =>
      Object.entries(MOVED_PAGES).map(async ([from, to]) => {
        // `localeBase` ends in a slash and both paths start with one, so the
        // locale prefix is taken without it.
        const prefix = localeBase(lang).slice(0, -1);
        // `cleanUrls` serves `a/b` from `a/b.html`, so that is the file to write.
        const file = resolve(outDir, `.${prefix}${from}.html`);

        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, movedPage(`${prefix}${to}`), 'utf8');
      })
    )
  );
}

/** `/llms.txt` for the default locale, `/{lang}/llms.txt` for every other one. */
async function writeLlmsTxt(outDir: string): Promise<void> {
  await Promise.all(
    supportLocales.map(async (lang) => {
      // `localeBase` leads with a slash, which `resolve` would read as a path of
      // its own and answer with `/llms.txt` on the filesystem.
      const file = resolve(outDir, `${localeBase(lang).slice(1)}llms.txt`);

      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, llmsTxt(lang), 'utf8');
    })
  );
}

export default defineConfig(config);
