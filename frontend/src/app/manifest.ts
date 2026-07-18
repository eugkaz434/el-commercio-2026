import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EL COMMERCIO 2026",
    short_name: "ELC 2026",
    description:
      "The commerce fest of Chavara Public School, Pala — events, registration and results.",
    start_url: "/",
    display: "standalone",
    background_color: "#081229",
    theme_color: "#081229",
  };
}
