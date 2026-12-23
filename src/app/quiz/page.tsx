import type { Metadata } from "next";
import { QuizClient } from "./QuizClient";

export const metadata: Metadata = {
  title: "Quiz di stile",
  description: "Quattro domande e ti proponiamo un look MERIDIA completo, già scontato del 15%.",
};

export default function QuizPage() {
  return <QuizClient />;
}
