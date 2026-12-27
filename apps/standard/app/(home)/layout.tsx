import type { ReactNode } from "react";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { HomeContainer } from "@/components/home-container";
import { getDocsConfig } from "@/app/layout.config";

export default function Layout({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  const { config } = getDocsConfig();

  return (
    <HomeLayout {...config} slots={{ container: HomeContainer }}>
      {children}
    </HomeLayout>
  );
}
