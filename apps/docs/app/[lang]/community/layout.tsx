import { HomeLayout } from "fumadocs-ui/layouts/home";
import { HomeContainer } from "@/components/home-container";
import Masthead from "@/components/Masthead";
import { getMYDSConfig } from "@/app/[lang]/layout.config";
import Image from "next/image";
import { Tag } from "@/components/Tag";

export default async function Layout({
  children,
  params,
}: LayoutProps<"/[lang]/community">): Promise<React.ReactElement> {
  const { lang } = (await params) as { lang: "en" | "ms" };
  const { config } = getMYDSConfig(lang);

  return (
    <div>
      <Masthead lang={lang} />
      <HomeLayout
        {...config}
        slots={{ container: HomeContainer }}
        nav={{
          title: (
            <div className="flex items-center gap-3">
              <Image
                width={32}
                height={32}
                src="/common/logo.svg"
                alt="MYDS Logo"
              />
              <h3 className="font-heading text-[18px] leading-[26px] font-semibold">
                MYDS
              </h3>
              <Tag className="text-txt-accent text-xs">Beta</Tag>
            </div>
          ),
        }}
        searchToggle={{ enabled: false }}
      >
        {children}
      </HomeLayout>
    </div>
  );
}
