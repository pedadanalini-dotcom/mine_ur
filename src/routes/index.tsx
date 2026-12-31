import { createFileRoute } from "@tanstack/react-router";

import { RomanceExperience } from "@/components/RomanceExperience";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Raviteja, Will You Be With Me Forever? | A Letter from Bangaram" },
      {
        name: "description",
        content: "A dreamy four-part love letter, made from real memories for Raviteja.",
      },
      { property: "og:title", content: "Raviteja, Will You Be With Me Forever?" },
      {
        property: "og:description",
        content: "A little gift, a love letter, four memory gifts, and one forever question.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <RomanceExperience />;
}
