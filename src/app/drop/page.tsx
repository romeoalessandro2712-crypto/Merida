import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { DropClient } from "./DropClient";

export const metadata: Metadata = {
  title: "Prima Edizione",
  description: "Il primo drop MERIDIA: otto stili per uomo e donna, 300 pezzi numerati per ognuno. Accesso anticipato di 48 ore per il Circolo.",
  alternates: { canonical: siteUrl("drop/") },
};

export default function DropPage() {
  return <DropClient />;
}
