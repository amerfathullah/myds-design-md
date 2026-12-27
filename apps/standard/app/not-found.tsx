import type { Metadata } from "next";
import Link from "next/link";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { getDocsConfig } from "@/app/layout.config";
import { HomeContainer } from "@/components/home-container";
import { ArrowBackIcon } from "@amerfathullah/myds-react/icon";
import { Button, ButtonIcon } from "@/components/myds";

export const metadata: Metadata = {
  title: "Halaman tidak dijumpai",
};

export default function NotFound() {
  const { config } = getDocsConfig();

  return (
    <HomeLayout {...config} slots={{ container: HomeContainer }}>
      <main
        id="nd-page"
        tabIndex={-1}
        className="flex min-h-[90vh] scroll-mt-14 flex-col items-center justify-center gap-6 px-4.5 text-center"
      >
        <h1>Halaman tidak dijumpai</h1>
        <p>Halaman yang anda cari tidak wujud.</p>
        <Button variant="default-outline" size="large" asChild>
          <Link href="/">
            <ButtonIcon>
              <ArrowBackIcon />
            </ButtonIcon>
            Kembali ke Halaman Utama
          </Link>
        </Button>
      </main>
    </HomeLayout>
  );
}
