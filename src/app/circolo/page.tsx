import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { CircoloClient } from "./CircoloClient";

export const metadata: Metadata = {
  title: "Il Circolo",
  description: "Entra nel Circolo MERIDIA: 48 ore di accesso anticipato alla Prima Edizione e il numero che vorresti, da 1 a 300.",
  alternates: { canonical: siteUrl("circolo/") },
};

export default function CircoloPage() {
  return <CircoloClient />;
}
