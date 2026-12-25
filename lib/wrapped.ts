export interface WrappedPlayer {
  jugador: string;
  categoria_principal: string;
  ranking_pos: number;
  leyenda_posicion: string;
  partidos: number;
  sets: number;
  games: number;
  ganados: number;
  perdidos: number;
  mejor_resultado: string;
  categorias_jugadas: string;
  subio_categoria: boolean;
  atp_pos: number;
  atp_nombre: string;
  atp_pais: string;
  atp_bandera: string;
  atp_foto: string;
  clasicos: string[];
  mejor_torneo: string;
  mejor_racha: number;
  terceros_sets_jugados: number;
  terceros_sets_ganados: number;
  efectividad_3er_set: string;
top20_pj: number;
top20_pg: number;
top20_mejor_victoria: string;
top20_detalle_categorias: string[];
ranking_evolucion: { torneo: string; pos: number }[];
}

const WRAPPED_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTh4uKqSzG_egJjJH8uQ53Q2pMLgaidvIkCgR9OcLOilD7IAYq2ubjyXTw-ovOgA8cT6WAtMOKG-QQb/pub?gid=22657792&single=true&output=csv";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export async function getWrappedPlayers(): Promise<WrappedPlayer[]> {
  const res = await fetch(WRAPPED_CSV_URL, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error("No se pudo cargar Wrapped_2026");

  const text = await res.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  return lines.slice(1).map((line) => {
    const c = parseCsvLine(line);
    return {
      jugador: c[0] ?? "",
      categoria_principal: c[1] ?? "",
      ranking_pos: Number(c[2]) || 0,
      leyenda_posicion: c[3] ?? "",
      partidos: Number(c[4]) || 0,
      sets: Number(c[5]) || 0,
      games: Number(c[6]) || 0,
      ganados: Number(c[7]) || 0,
      perdidos: Number(c[8]) || 0,
      mejor_resultado: c[9] ?? "",
      categorias_jugadas: c[10] ?? "",
      subio_categoria: (c[11] ?? "").toUpperCase() === "SI",
      atp_pos: Number(c[12]) || 1,
      atp_nombre: c[13] ?? "",
      atp_pais: c[14] ?? "",
      atp_bandera: c[15] ?? "",
      atp_foto: c[16] ?? "/atp/1.jpg",
      clasicos: c[17] ? c[17].split(" | ").map((s) => s.trim()).filter(Boolean) : [],
      mejor_torneo: c[18] ?? "-",
      mejor_racha: Number(c[19]) || 0,
      terceros_sets_jugados: Number(c[20]) || 0,
      terceros_sets_ganados: Number(c[21]) || 0,
      efectividad_3er_set: c[22] ?? "-",
      // Dentro de return lines.slice(1).map((line) => { ... })
top20_pj: Number(c[23]) || 0,
top20_pg: Number(c[24]) || 0,
top20_mejor_victoria: c[25] && c[25] !== "-" ? c[25] : "",
top20_detalle_categorias:
  c[26] && c[26] !== "-"
    ? c[26].split(" | ").map((s) => s.trim()).filter(Boolean)
    : [],
ranking_evolucion:
  c[27] && c[27] !== "-"
    ? c[27]
        .split("|")
        .map((pair) => {
          const [torneo, posStr] = pair.split(":");
          const pos = Number(posStr);
          return torneo && pos > 0 ? { torneo: torneo.trim(), pos } : null;
        })
        .filter((x): x is { torneo: string; pos: number } => Boolean(x))
    : [],
    };
  });
}