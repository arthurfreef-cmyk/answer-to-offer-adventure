import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Noite Silenciosa — Protocolo de 7 Minutos" },
      { name: "description", content: "Conheça o Noite Silenciosa: conteúdo educativo com exercícios guiados de 7 minutos para língua, céu da boca e garganta e uma rotina de 21 dias." },
      { property: "og:title", content: "Noite Silenciosa — Protocolo de 7 Minutos" },
      { property: "og:description", content: "Conheça o Noite Silenciosa: conteúdo educativo com exercícios guiados de 7 minutos para língua, céu da boca e garganta e uma rotina de 21 dias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="h-dvh w-full overflow-hidden bg-background">
      <iframe
        className="block h-full w-full border-0"
        src="/funil.html"
        title="Noite Silenciosa — Protocolo de 7 Minutos"
      />
    </main>
  );
}
