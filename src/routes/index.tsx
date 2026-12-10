import { createFileRoute } from "@tanstack/react-router";
import { RpgGame } from "../components/RpgGame";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Crônicas de Eldoria — RPG" }, { name: "description", content: "Um RPG de turnos: explore, lute e derrote o dragão." }] }),
  component: RpgGame,
});
