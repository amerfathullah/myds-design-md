import type { Metadata } from "next";
import NextLink from "next/link";
import { Link } from "@/components/link";
import { LoginForm } from "@/components/login-form";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/login">): Promise<Metadata> {
  const { site, login } = getDictionary((await params).lang);
  return {
    title: `${login.title} | ${site.name}`,
    description: login.description,
  };
}

export default async function LoginPage({
  params,
}: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  const { login: text } = getDictionary(lang);

  return (
    <div className="page-container flex flex-col items-center py-16">
      <div className="flex w-full max-w-100 flex-col gap-8">
        <div className="flex flex-col gap-4 text-center">
          <h1 className="text-heading-md text-txt-black-900 font-semibold">
            {text.title}
          </h1>
          <p className="text-body-md">{text.description}</p>
        </div>
        <LoginForm lang={lang} text={text} />
        <p className="text-body-sm text-center">
          {text.noAccount}{" "}
          <Link asChild primary underline="always">
            <NextLink href={`/${lang}/register`}>{text.register}</NextLink>
          </Link>
        </p>
      </div>
    </div>
  );
}
