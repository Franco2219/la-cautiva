import { getWrappedPlayers } from "@/lib/wrapped";
import WrappedClient from "./WrappedClient";

export const metadata = {
  title: "Wrapped 2026 | La Cautiva Tenis y Pádel",
  description: "Reviví tus números, clásicos y tu par ATP de la temporada 2026 en La Cautiva.",
};

export default async function WrappedPage() {
  const players = await getWrappedPlayers();
  return <WrappedClient players={players} />;
}