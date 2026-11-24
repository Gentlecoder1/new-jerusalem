import { createFileRoute } from "@tanstack/react-router";
import { MobileApp } from "@/mobile-app/MobileApp";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "City of Truth App — New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Watch live services, sermons, give and send prayer requests from the City of Truth mobile app preview." },
      { property: "og:title", content: "City of Truth App" },
      { property: "og:description", content: "The New Jerusalem Deliverance Ministry mobile app — live services, sermons, giving and prayer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MobileApp,
});
