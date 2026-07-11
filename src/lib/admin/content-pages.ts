import { AdminContentList } from "@/components/admin/content-list";
import { AdminContentEdit } from "@/components/admin/content-edit-wrapper";

const configs = [
  { path: "destinations", table: "destinations" as const, title: "Destinations", extra: ["location"] as const },
  { path: "hotels", table: "hotels" as const, title: "Hotels", extra: ["location"] as const },
  { path: "guides", table: "guides" as const, title: "Guides", nameField: true, extra: ["languages"] as const },
  { path: "itineraries", table: "itineraries" as const, title: "Itineraries", extra: ["days"] as const },
  { path: "blog", table: "blog_posts" as const, title: "Blog", extra: ["excerpt", "content"] as const },
];

export { configs };
