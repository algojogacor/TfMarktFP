import Link from "next/link";
import { ArrowLeft, Compass, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 items-center px-4 py-16">
      <Card className="w-full overflow-hidden p-0">
        <div className="pitch-scoreboard px-6 py-8 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[var(--color-pitch-signal)]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="font-mono-num mt-3 text-xs font-bold tracking-[0.2em] text-[var(--color-pitch-signal)] uppercase">
            Kesalahan 404
          </p>
          <h1 className="mt-1 text-4xl font-extrabold text-white uppercase sm:text-5xl">
            Halaman Tidak Ditemukan
          </h1>
        </div>

        <div className="space-y-5 p-6 text-center">
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--color-ink-muted)]">
            Tautan yang kamu buka mungkin sudah berubah, dihapus, atau salah
            ketik. Kamu bisa kembali ke Beranda atau lanjut mencari pemain di
            Direktori Pemain.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/pemain">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Lihat Direktori Pemain</span>
              </Link>
            </Button>
          </div>
        </div>
      </Card>
    </main>
  );
}
