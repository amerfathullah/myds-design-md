// Every page of the docs site and apps/standard opens with one skip link, in
// the page's language, that points at the page's one <main> or, on a docs
// page, its article (#421)
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const page = vi.hoisted(() => ({ lang: "en" }));
vi.mock("next/navigation", () => ({
  useParams: () => ({ lang: page.lang }),
  usePathname: () => `/${page.lang}`,
  useRouter: () => ({ push() {}, refresh() {} }),
  notFound: () => {
    throw new Error("not found");
  },
}));
// Vitest gives these two CommonJS modules' exports, not their default
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
// Two of the home page's sections are async, which only a server can render
vi.mock("@/components/home/About", () => ({ default: () => null }));
vi.mock("@/components/home/PreviewContent", () => ({ default: () => null }));
const toc = [{ title: "Usage", url: "#usage", depth: 2 }];
vi.mock("@/app/[lang]/source", () => ({
  source: {
    getPageTree: () => ({ name: "Docs", children: [] }),
    getPage: () => ({
      data: {
        title: "Button",
        load: async () => ({ body: () => <h2 id="usage">Usage</h2>, toc }),
      },
    }),
  },
}));

import CommunityLayout from "./[lang]/community/layout";
import CommunityPage from "./[lang]/community/page";
import DocsLayout from "./[lang]/docs/layout";
import DocsPage from "./[lang]/docs/[[...slug]]/page";
import HomeLayout from "./[lang]/(home)/layout";
import HomePage from "./[lang]/(home)/page";
import IconLayout from "./[lang]/icon/layout";
import IconPage from "./[lang]/icon/page";
import LangLayout from "./[lang]/layout";
import NotFound from "./not-found";

const app = resolve(__dirname);
const text = {
  en: "Skip to main content",
  ms: "Langkau ke kandungan utama",
};
type Lang = keyof typeof text;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each page's own props
type Part = (props: any) => ReactNode | Promise<ReactNode>;
const docs: Record<string, [Part, Part]> = {
  home: [HomeLayout, HomePage],
  community: [CommunityLayout, CommunityPage],
  icon: [IconLayout, IconPage],
  docs: [DocsLayout, DocsPage],
};

let root: Root;
const all = (selector: string) => [
  ...document.querySelectorAll<HTMLElement>(selector),
];

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  root = createRoot(document.body.appendChild(document.createElement("div")));
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

// Renders the page `name` in its layout, inside the site's
async function render(name: string, lang: Lang) {
  page.lang = lang;
  const params = Promise.resolve({ lang, slug: ["button"] });
  const [Layout, Page] = docs[name];
  // A client page reads its params with `use`; a server one is awaited
  const content =
    Page === CommunityPage ? <Page params={params} /> : await Page({ params });
  const element = await LangLayout({
    params,
    children: await Layout({ params, children: content }),
  } as never);
  await act(async () => root.render(element));
}

function expectFrame(lang: Lang, target: string) {
  // The first link or button in the page is the skip link
  const [first] = all("a[href], button");
  expect(first.textContent).toBe(text[lang]);
  expect(first.getAttribute("href")).toBe("#nd-page");

  const targets = all("#nd-page");
  expect(targets.map(({ tagName }) => tagName)).toEqual([target]);
  expect(targets[0].getAttribute("tabindex")).toBe("-1");

  const mains = all("main");
  expect(mains).toHaveLength(1);
  expect(mains[0].contains(targets[0])).toBe(true);
  expect(all("main #nd-nav, main footer, main #masthead")).toEqual([]);
}

test.each(
  Object.keys(docs).flatMap((name) =>
    (["en", "ms"] as const).map((lang) => [name, lang] as const),
  ),
)("the %s page in %s", async (name, lang) => {
  await render(name, lang);
  expectFrame(lang, name === "docs" ? "ARTICLE" : "MAIN");
});

test("the 404 page", async () => {
  page.lang = "ms";
  await act(async () => root.render(<NotFound />));
  expectFrame("ms", "MAIN");
});

// Fumadocs' own skip link, on docs pages, is there and can't be turned off
test("both sites hide Fumadocs' skip link, and only that", async () => {
  await render("docs", "en");
  const hidden = '#nd-docs-layout > a[href="#nd-page"]';
  expect(all(hidden).map((link) => link.textContent)).toEqual([
    "Skip to Content",
  ]);
  for (const site of [".", "../../standard/app"])
    expect(readFileSync(resolve(app, site, "global.css"), "utf8")).toContain(
      `${hidden} {\n  display: none;\n}`,
    );
});

// apps/standard has no tests of its own, and resolves its own modules, so
// this reads its files
test("apps/standard's frame does the same", () => {
  const read = (file: string) =>
    readFileSync(resolve(app, "../../standard", file), "utf8");
  expect(read("app/layout.tsx")).toMatch(
    /<body>\s*(?:\{\/\*.*?\*\/\}\s*)?<Skiplink href="#nd-page">Langkau ke kandungan utama<\/Skiplink>\s*<Masthead/s,
  );
  for (const file of ["app/(home)/page.tsx", "app/not-found.tsx"]) {
    const mains = read(file).match(/<main[^>]*>/g);
    expect(mains, file).toHaveLength(1);
    expect(mains![0]).toMatch(/id="nd-page"\s+tabIndex=\{-1\}/);
  }
  for (const file of ["app/(home)/layout.tsx", "app/not-found.tsx"])
    expect(read(file)).toContain("slots={{ container: HomeContainer }}");
  expect(read("components/home-container.tsx")).toBe(
    readFileSync(resolve(app, "../components/home-container.tsx"), "utf8"),
  );
  expect(read("app/docs/[[...slug]]/page.tsx")).toMatch(
    /<DocsPage[^]*?tabIndex=\{-1\}[^]*?>/,
  );
});
