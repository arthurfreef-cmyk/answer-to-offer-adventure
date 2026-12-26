import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Descubra o perfil do seu ronco — Noite Silenciosa" },
      { name: "description", content: "Responda 7 perguntas, descubra o perfil do seu ronco e conheça o Noite Silenciosa — Protocolo de 7 Minutos." },
      { property: "og:title", content: "Noite Silenciosa — Protocolo de 7 Minutos" },
      { property: "og:description", content: "Descubra o perfil do seu ronco e conheça o Plano Completo por R$ 47,00." },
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
        title="Noite Silenciosa — quiz e página completa"
      />
    </main>
  );
}
