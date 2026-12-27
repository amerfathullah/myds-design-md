import { source } from "@/app/[lang]/source";
import type { Metadata } from "next";
import {
  DocsPage,
  DocsBody,
  DocsDescription,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { notFound } from "next/navigation";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { Heading } from "fumadocs-ui/components/heading";
import Image from "next/image";
import { darkify } from "@/lib/constant";
import { docsHref } from "@/lib/docs-href";
import { getRosetta } from "@/locales/_server";
import { ComponentProps, ImgHTMLAttributes } from "react";

export default async function Page({
  params,
}: PageProps<"/[lang]/docs/[[...slug]]">) {
  const { slug, lang } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();

  return (
    <DocsPage
      toc={toc}
      full={page.data.full}
      // The skip link's target. Its title lands below the sticky bars.
      tabIndex={-1}
      className="scroll-mt-(--fd-docs-row-3) outline-none"
    >
      <DocsTitle className="font-body font-semibold">
        {page.data.title}
      </DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={{
            ...defaultMdxComponents,
            a: ({
              href,
              ...props
            }: ComponentProps<typeof defaultMdxComponents.a>) => (
              <defaultMdxComponents.a {...props} href={docsHref(href, lang)} />
            ),
            Card: ({
              href,
              ...props
            }: ComponentProps<typeof defaultMdxComponents.Card>) => (
              <defaultMdxComponents.Card
                {...props}
                href={docsHref(href, lang)}
              />
            ),
            h1: (props) => (
              <Heading as="h1" {...props} className="font-body font-semibold" />
            ),
            h2: (props) => (
              <Heading as="h2" {...props} className="font-body font-semibold" />
            ),
            h3: (props) => (
              <Heading as="h3" {...props} className="font-body font-semibold" />
            ),
            h4: (props) => (
              <Heading as="h4" {...props} className="font-body font-semibold" />
            ),
            h5: (props) => (
              <Heading as="h5" {...props} className="font-body font-semibold" />
            ),
            h6: (props) => (
              <Heading as="h6" {...props} className="font-body font-semibold" />
            ),
            img: (props: ImgHTMLAttributes<HTMLImageElement>) => {
              const [light, dark] = [
                props.src as string,
                darkify(props.src as string),
              ];

              const alt = props.alt || "";

              const { width, height } = props;
              const widthNum =
                width !== undefined
                  ? parseInt(width.toString(), 10)
                  : undefined;

              const heightNum =
                height !== undefined
                  ? parseInt(height.toString(), 10)
                  : undefined;

              return (
                <>
                  <Image
                    {...props}
                    src={light}
                    className="img-light"
                    alt={alt}
                    width={widthNum}
                    height={heightNum}
                  />
                  <Image
                    {...props}
                    src={dark || light}
                    className="img-dark"
                    alt={alt}
                    width={widthNum}
                    height={heightNum}
                  />
                </>
              );
            },
          }}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/docs/[[...slug]]">) {
  const { slug, lang } = await params;
  const { t } = getRosetta(lang as "en" | "ms");
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      title: `${page.data.title} — MYDS`,
      description: page.data.description,
      images: {
        url: t("metadata.openGraph.images.1.url"),
        alt: t("metadata.openGraph.images.1.alt"),
      },
      url: t("metadata.openGraph.url.index"),
    },
  } satisfies Metadata;
}
