import type { Metadata } from "next";
import { RegisterForm } from "@/components/register-form";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/register">): Promise<Metadata> {
  const { site, register } = getDictionary((await params).lang);
  return {
    title: `${register.title} | ${site.name}`,
    description: register.description,
  };
}

export default async function RegisterPage({
  params,
}: PageProps<"/[lang]/register">) {
  const { lang } = await params;
  const { login, register } = getDictionary(lang);

  return (
    <div className="page-container flex flex-col items-center py-16">
      <RegisterForm lang={lang} text={register} emailText={login.email} />
    </div>
  );
}
