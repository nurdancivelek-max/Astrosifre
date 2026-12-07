export function legalHead(title: string, description: string, path: string) {
  return {
    meta: [
      { title: `${title} — AstroŞifre` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — AstroŞifre` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `https://astrosifre.lovable.app${path}` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `https://astrosifre.lovable.app${path}` }],
  };
}