"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import type { WrappedPlayer } from "@/lib/wrapped";
import { MissingPlayerForm } from "./MissingPlayerForm";
import clubIcon from "@/app/icon.png";

interface Props {
  players: WrappedPlayer[];
}

const COUNTRY_TO_FLAG: Record<string, { flag: string; name: string }> = {
  ARG: { flag: "🇦🇷", name: "Argentina" },
  AR: { flag: "🇦🇷", name: "Argentina" },
  ESP: { flag: "🇪🇸", name: "España" },
  ES: { flag: "🇪🇸", name: "España" },
  ITA: { flag: "🇮🇹", name: "Italia" },
  IT: { flag: "🇮🇹", name: "Italia" },
  FRA: { flag: "🇫🇷", name: "Francia" },
  FR: { flag: "🇫🇷", name: "Francia" },
  USA: { flag: "🇺🇸", name: "Estados Unidos" },
  US: { flag: "🇺🇸", name: "Estados Unidos" },
  GER: { flag: "🇩🇪", name: "Alemania" },
  DE: { flag: "🇩🇪", name: "Alemania" },
  SRB: { flag: "🇷🇸", name: "Serbia" },
  RS: { flag: "🇷🇸", name: "Serbia" },
  RUS: { flag: "🇷🇺", name: "Rusia" },
  RU: { flag: "🇷🇺", name: "Rusia" },
  GBR: { flag: "🇬🇧", name: "Reino Unido" },
  GB: { flag: "🇬🇧", name: "Reino Unido" },
  AUS: { flag: "🇦🇺", name: "Australia" },
  AU: { flag: "🇦🇺", name: "Australia" },
  CAN: { flag: "🇨🇦", name: "Canadá" },
  CA: { flag: "🇨🇦", name: "Canadá" },
  NOR: { flag: "🇳🇴", name: "Noruega" },
  NO: { flag: "🇳🇴", name: "Noruega" },
  DEN: { flag: "🇩🇰", name: "Dinamarca" },
  DK: { flag: "🇩🇰", name: "Dinamarca" },
  GRE: { flag: "🇬🇷", name: "Grecia" },
  GR: { flag: "🇬🇷", name: "Grecia" },
  POL: { flag: "🇵🇱", name: "Polonia" },
  PL: { flag: "🇵🇱", name: "Polonia" },
  CHI: { flag: "🇨🇱", name: "Chile" },
  CL: { flag: "🇨🇱", name: "Chile" },
  BRA: { flag: "🇧🇷", name: "Brasil" },
  BR: { flag: "🇧🇷", name: "Brasil" },
  URU: { flag: "🇺🇾", name: "Uruguay" },
  UY: { flag: "🇺🇾", name: "Uruguay" },
  COL: { flag: "🇨🇴", name: "Colombia" },
  CO: { flag: "🇨🇴", name: "Colombia" },
  PER: { flag: "🇵🇪", name: "Perú" },
  PE: { flag: "🇵🇪", name: "Perú" },
  SUI: { flag: "🇨🇭", name: "Suiza" },
  CH: { flag: "🇨🇭", name: "Suiza" },
  AUT: { flag: "🇦🇹", name: "Austria" },
  AT: { flag: "🇦🇹", name: "Austria" },
  BEL: { flag: "🇧🇪", name: "Bélgica" },
  BE: { flag: "🇧🇪", name: "Bélgica" },
  NED: { flag: "🇳🇱", name: "Países Bajos" },
  NL: { flag: "🇳🇱", name: "Países Bajos" },
  CZE: { flag: "🇨🇿", name: "República Checa" },
  CZ: { flag: "🇨🇿", name: "República Checa" },
  CRO: { flag: "🇭🇷", name: "Croacia" },
  HR: { flag: "🇭🇷", name: "Croacia" },
  BUL: { flag: "🇧🇬", name: "Bulgaria" },
  BG: { flag: "🇧🇬", name: "Bulgaria" },
  JPN: { flag: "🇯🇵", name: "Japón" },
  JP: { flag: "🇯🇵", name: "Japón" },
  KAZ: { flag: "🇰🇿", name: "Kazajistán" },
  KZ: { flag: "🇰🇿", name: "Kazajistán" },
  POR: { flag: "🇵🇹", name: "Portugal" },
  PT: { flag: "🇵🇹", name: "Portugal" },
  HUN: { flag: "🇭🇺", name: "Hungría" },
  HU: { flag: "🇭🇺", name: "Hungría" },
  MON: { flag: "🇲🇨", name: "Mónaco" },
  MC: { flag: "🇲🇨", name: "Mónaco" },
};

// Convierte "Apellido, Nombre" -> "Nombre Apellido" sin coma
function formatPlayerName(raw: string): string {
  const clean = (raw || "").trim();
  if (!clean.includes(",")) return clean;
  const [apellido, ...resto] = clean.split(",");
  const nombre = resto.join(" ").trim();
  return nombre ? `${nombre} ${apellido.trim()}` : apellido.trim();
}

// Formatea los strings de clásicos invirtiendo el nombre y conservando el historial
function formatClasicoLine(raw: string): string {
  const clean = (raw || "").trim();
  const parenIdx = clean.indexOf("(");
  if (parenIdx > 0) {
    const rivalRaw = clean.slice(0, parenIdx).trim();
    const rest = clean.slice(parenIdx).trim();
    return `${formatPlayerName(rivalRaw)} ${rest}`;
  }
  return formatPlayerName(clean);
}

// Extrae rival, historial y lista de resultados individuales cuando hay un solo clásico
function parseSingleClasico(raw: string): {
  headerLine: string;
  matchResults: string[];
} {
  const formatted = formatClasicoLine(raw);
  const match = formatted.match(/^(.+?\(\d+\s*-\s*\d+\))\s*[:\-·|]?\s*(.*)$/);
  if (match) {
    const headerLine = match[1].trim();
    const extra = match[2].trim();
    const results = extra
      ? extra
          .split(/\s*[,;/·]\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    return { headerLine, matchResults: results };
  }

  const insideMatch = formatted.match(
    /^(.+?)\((\d+\s*-\s*\d+)\s*[:\-·,;]\s*([^)]+)\)\s*$/
  );
  if (insideMatch) {
    const headerLine = `${insideMatch[1].trim()} (${insideMatch[2].trim()})`;
    const results = insideMatch[3]
      .split(/\s*[,;/·]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    return { headerLine, matchResults: results };
  }

  return { headerLine: formatted, matchResults: [] };
}

// Detecta múltiples campeonatos y arma títulos/finales con emojis de copa o medalla
function formatAchievements(player: WrappedPlayer): {
  emojiPrefix: string;
  headline: string;
  tournamentsLine: string;
  compactCardText: string;
} {
  const resRaw = (player.mejor_resultado || "").trim();
  const tornRaw = (player.mejor_torneo || "").trim();

  const cleanText = (s: string) =>
    s
      .replace(/\(\d+\s*-\s*\d+\)/g, "")
      .replace(/[()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const resClean = cleanText(resRaw);
  const tornClean = cleanText(tornRaw);

  const isChampion = /campe[oó]n|bicampe[oó]n|tricampe[oó]n/i.test(resClean);
  const isFinalist = /\bfinalista\b/i.test(resClean);

  const splitTournaments = (str: string) =>
    str
      .split(/\s*(?:[,;|/·+\n]|\s+y\s+)\s*/i)
      .map((t) => t.trim())
      .filter((t) => t && t !== "-");

  const tournaments: string[] = [];
  for (const t of splitTournaments(tornClean)) {
    if (!tournaments.some((x) => x.toLowerCase() === t.toLowerCase())) {
      tournaments.push(t);
    }
  }

  if (isChampion) {
    const extraFromRes = resClean
      .replace(
        /^(bi|tri)?campe[oó]n(es)?\s*(x\s*\d+|\d+\s*veces|\d+\s*t[ií]tulos?)?\s*[:\-·]?\s*/i,
        ""
      )
      .trim();
    if (extraFromRes && !/^\d+$/.test(extraFromRes)) {
      for (const t of splitTournaments(extraFromRes)) {
        if (!tournaments.some((x) => x.toLowerCase() === t.toLowerCase())) {
          tournaments.push(t);
        }
      }
    }
  }

  let parsedCount = 0;
  if (/tetracampe[oó]n/i.test(resClean)) parsedCount = 4;
  else if (/tricampe[oó]n/i.test(resClean)) parsedCount = 3;
  else if (/bicampe[oó]n/i.test(resClean)) parsedCount = 2;
  else {
    const countMatch = resClean.match(
      /x\s*(\d+)|(\d+)\s*(?:t[ií]tulo|veces|campeonato)/i
    );
    if (countMatch) {
      parsedCount = Number(countMatch[1] || countMatch[2]) || 0;
    }
  }

  const trophyCount = isChampion
    ? Math.max(1, parsedCount, tournaments.length)
    : 0;

  if (isChampion) {
    const championLabels: Record<number, string> = {
      1: "Campeón",
      2: "Bicampeón",
      3: "Tricampeón",
      4: "Tetracampeón",
    };
    const title = championLabels[trophyCount] ?? `Campeón (${trophyCount})`;
    const cups = "🏆".repeat(Math.min(trophyCount, 6));
    const tLabel = tournaments.join(" · ");
    return {
      emojiPrefix: cups,
      headline: title,
      tournamentsLine: tLabel,
      compactCardText: tLabel ? `${cups} ${title} · ${tLabel}` : `${cups} ${title}`,
    };
  }

  if (isFinalist) {
    const tLabel = tournaments.join(" · ");
    return {
      emojiPrefix: "🥈",
      headline: "Finalista",
      tournamentsLine: tLabel,
      compactCardText: tLabel ? `🥈 Finalista · ${tLabel}` : "🥈 Finalista",
    };
  }

  const mainLabel = resClean || "-";
  const tLabel =
    tournaments.length > 0 &&
    !mainLabel.toLowerCase().includes(tournaments[0].toLowerCase())
      ? tournaments.join(" · ")
      : "";

  return {
    emojiPrefix: "",
    headline: mainLabel,
    tournamentsLine: tLabel,
    compactCardText: tLabel ? `${mainLabel} · ${tLabel}` : mainLabel,
  };
}

function resolveAtpFlag(player: WrappedPlayer): {
  flag: string;
  countryName: string;
} {
  const rawBandera = (player.atp_bandera || "").trim();
  const rawPais = (player.atp_pais || "").trim();

  if (rawBandera && !/^[A-Za-z]{1,4}$/.test(rawBandera)) {
    const byCode = COUNTRY_TO_FLAG[rawPais.toUpperCase()];
    return {
      flag: rawBandera,
      countryName: byCode ? byCode.name : rawPais,
    };
  }

  const code = (rawBandera || rawPais).toUpperCase();
  if (COUNTRY_TO_FLAG[code]) {
    return {
      flag: COUNTRY_TO_FLAG[code].flag,
      countryName: COUNTRY_TO_FLAG[code].name,
    };
  }

  const byName = Object.values(COUNTRY_TO_FLAG).find(
    (entry) => entry.name.toUpperCase() === rawPais.toUpperCase()
  );
  if (byName) {
    return { flag: byName.flag, countryName: byName.name };
  }

  return { flag: "🎾", countryName: rawPais || rawBandera };
}

export default function WrappedClient({ players }: Props) {
  function RankingEvolutionChart({
    data,
  }: {
    data: { torneo: string; pos: number }[];
  }) {
    if (!data || data.length === 0) {
      return (
        <div className="bg-[#111111] p-5 text-sm text-zinc-400">
          No hay suficientes torneos cargados para trazar tu curva de ranking.
        </div>
      );
    }
  
    const width = 340;
    const height = 220;
    const padX = 28;
    const padY = 26;
  
    const maxPos = Math.max(...data.map((d) => d.pos), 10);
    const minPos = 1;
  
    const points = data.map((d, i) => {
      const x =
        data.length === 1
          ? width / 2
          : padX + (i / (data.length - 1)) * (width - padX * 2);
      const y =
        padY +
        ((d.pos - minPos) / Math.max(1, maxPos - minPos)) * (height - padY * 2);
      return { ...d, x, y };
    });
  
    const pathD = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
  
    return (
      <div className="bg-[#111111] p-3 border border-zinc-900">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
        >
          <defs>
            <filter id="meteorGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="fluorTrail" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF5F1F" stopOpacity="0.25" />
              <stop offset="65%" stopColor="#FF7A00" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFAE42" stopOpacity="1" />
            </linearGradient>
          </defs>
  
          {[minPos, Math.round((minPos + maxPos) / 2), maxPos].map((lvl) => {
            const y =
              padY +
              ((lvl - minPos) / Math.max(1, maxPos - minPos)) * (height - padY * 2);
            return (
              <g key={lvl}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#222222"
                  strokeDasharray="3 4"
                />
                <text
                  x={padX - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-zinc-500 text-[9px] font-bold"
                >
                  #{lvl}
                </text>
              </g>
            );
          })}
  
          <path
            d={pathD}
            fill="none"
            stroke="#FF5F1F"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.28"
            pathLength={1}
            className="meteor-line"
          />
  
          <path
            d={pathD}
            fill="none"
            stroke="url(#fluorTrail)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#meteorGlow)"
            pathLength={1}
            className="meteor-line"
          />
  
          <circle r="5" fill="#FFF3D6" filter="url(#meteorGlow)">
            <animateMotion dur="3s" fill="freeze" path={pathD} />
          </circle>
  
          {points.map((p, i) => (
            <g
              key={`${p.torneo}-${i}`}
              className="meteor-dot"
              style={{
                animationDelay: `${(i / Math.max(1, points.length - 1)) * 2.7}s`,
              }}
            >
              <circle cx={p.x} cy={p.y} r="3.5" fill="#FF5F1F" />
              <text
                x={p.x}
                y={p.y - 8}
                textAnchor="middle"
                className="fill-[#F4F1EA] text-[9px] font-black"
              >
                #{p.pos}
              </text>
              <text
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                className="fill-zinc-500 text-[8px] font-semibold"
              >
                {p.torneo.slice(0, 4)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("TODAS");
  const [selectedPlayer, setSelectedPlayer] = useState<WrappedPlayer | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<"next" | "prev">("next");
  const [imgError, setImgError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [sharingIg, setSharingIg] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);

  const TOTAL_SLIDES = 10;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const jugadorParam = params.get("jugador");
    if (jugadorParam && players.length > 0) {
      const target = jugadorParam.toLowerCase().trim();
      const found = players.find(
        (p) =>
          p.jugador.toLowerCase() === target ||
          formatPlayerName(p.jugador).toLowerCase() === target
      );
      if (found) {
        setSelectedPlayer(found);
        setSlideIndex(0);
      }
    }
  }, [players]);

  const availableCategories = useMemo(() => {
    const cats = Array.from(
      new Set(players.map((p) => p.categoria_principal).filter(Boolean))
    );
    return ["TODAS", ...cats];
  }, [players]);

  const filteredPlayers = useMemo(() => {
    const q = search.toLowerCase().trim();
    return players.filter((p) => {
      const matchCat =
        catFilter === "TODAS" || p.categoria_principal === catFilter;
      const displayName = formatPlayerName(p.jugador).toLowerCase();
      const matchName =
        !q || displayName.includes(q) || p.jugador.toLowerCase().includes(q);
      return matchCat && matchName;
    });
  }, [players, search, catFilter]);

  const matchesRankingStats = useMemo(() => {
    if (!selectedPlayer) return null;

    const sortedGeneral = [...players].sort(
      (a, b) => b.partidos - a.partidos || b.ganados - a.ganados
    );
    const generalPos =
      sortedGeneral.findIndex(
        (p) =>
          p.jugador === selectedPlayer.jugador &&
          p.categoria_principal === selectedPlayer.categoria_principal
      ) + 1;

    const sameCategory = players
      .filter((p) => p.categoria_principal === selectedPlayer.categoria_principal)
      .sort((a, b) => b.partidos - a.partidos || b.ganados - a.ganados);

    const categoryPos =
      sameCategory.findIndex((p) => p.jugador === selectedPlayer.jugador) + 1;

    const top10Category = sameCategory.slice(0, 10).map((p, idx) => ({
      pos: idx + 1,
      rawJugador: p.jugador,
      displayJugador: formatPlayerName(p.jugador),
      partidos: p.partidos,
    }));

    return {
      generalPos,
      totalGeneral: sortedGeneral.length,
      categoryPos,
      totalCategory: sameCategory.length,
      isTop10Category: categoryPos > 0 && categoryPos <= 10,
      top10Category,
    };
  }, [players, selectedPlayer]);

  const handleSelectPlayer = (player: WrappedPlayer) => {
    setSelectedPlayer(player);
    setSlideIndex(0);
    setSlideDir("next");
    setImgError(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("jugador", player.jugador);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleClearPlayer = () => {
    setSelectedPlayer(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("jugador");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const nextSlide = useCallback(() => {
    setSlideDir("next");
    setSlideIndex((prev) => (prev < TOTAL_SLIDES - 1 ? prev + 1 : prev));
  }, []);

  const prevSlide = useCallback(() => {
    setSlideDir("prev");
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  useEffect(() => {
    if (!selectedPlayer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "Escape") handleClearPlayer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPlayer, nextSlide, prevSlide]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a")) return;
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || dragStartY.current === null) return;
    const dx = e.clientX - dragStartX.current;
    const dy = e.clientY - dragStartY.current;
    dragStartX.current = null;
    dragStartY.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const handleShareImage = async (
    player: WrappedPlayer,
    target: "whatsapp" | "instagram"
  ) => {
    setSharingIg(true);
    try {
      const displayName = formatPlayerName(player.jugador);
      const achievement = formatAchievements(player);
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.fillStyle = "#080808";
        ctx.fillRect(0, 0, 1080, 1920);

        ctx.fillStyle = "#b85032";
        ctx.fillRect(96, 120, 888, 12);

        ctx.fillStyle = "#71717a";
        ctx.font = "800 28px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("LA CAUTIVA TENIS Y PÁDEL  ·  2026", 96, 195);

        ctx.fillStyle = "#b85032";
        ctx.font = "900 38px sans-serif";
        ctx.fillText(
          `CATEGORÍA ${player.categoria_principal.toUpperCase()}`,
          96,
          290
        );

        const [firstName, ...lastNameParts] = displayName.split(" ");
        ctx.fillStyle = "#f4f1ea";
        ctx.font = "900 112px sans-serif";
        ctx.fillText(firstName, 96, 390);
        ctx.fillText(lastNameParts.join(" "), 96, 515);

        const winPct =
          player.partidos > 0
            ? Math.round((player.ganados / player.partidos) * 100)
            : 0;

        const cards = [
          {
            label: "PARTIDOS",
            value: `${player.partidos}`,
            sub: `${player.sets} sets · ${player.games} games`,
            valColor: "#f4f1ea",
          },
          {
            label: "RÉCORD",
            value: `${player.ganados} - ${player.perdidos}`,
            sub: `${winPct}% efectividad`,
            valColor: "#7d9b56",
          },
          {
            label: "MEJOR RACHA",
            value: `${player.mejor_racha}`,
            sub: "victorias seguidas",
            valColor: "#b85032",
          },
          {
            label: "SUPER TIE-BREAK",
            value: `${player.terceros_sets_ganados}/${player.terceros_sets_jugados}`,
            sub: `${player.efectividad_3er_set} en 3er set`,
            valColor: "#f4f1ea",
          },
        ];

        const startY = 580;
        const boxW = 430;
        const boxH = 260;
        const gap = 28;

        cards.forEach((c, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = 96 + col * (boxW + gap);
          const y = startY + row * (boxH + gap);

          ctx.fillStyle = "#121212";
          ctx.fillRect(x, y, boxW, boxH);

          ctx.fillStyle = "#71717a";
          ctx.font = "800 24px sans-serif";
          ctx.fillText(c.label, x + 34, y + 58);

          ctx.fillStyle = c.valColor;
          ctx.font = "900 84px sans-serif";
          ctx.fillText(c.value, x + 34, y + 158);

          ctx.fillStyle = "#a1a1aa";
          ctx.font = "600 26px sans-serif";
          ctx.fillText(c.sub, x + 34, y + 215);
        });

        const row3Y = startY + (boxH + gap) * 2;
        ctx.fillStyle = "#121212";
        ctx.fillRect(96, row3Y, boxW, boxH);

        ctx.fillStyle = "#71717a";
        ctx.font = "800 24px sans-serif";
        ctx.fillText(
          `CAT. ${player.categoria_principal.toUpperCase()}`,
          130,
          row3Y + 58
        );

        ctx.fillStyle = "#b85032";
        ctx.font = "900 84px sans-serif";
        ctx.fillText(`#${player.ranking_pos}`, 130, row3Y + 158);

        ctx.fillStyle = "#a1a1aa";
        ctx.font = "600 26px sans-serif";
        ctx.fillText("del ranking", 130, row3Y + 215);

        const rightX = 96 + boxW + gap;
        ctx.fillStyle = "#121212";
        ctx.fillRect(rightX, row3Y, boxW, boxH);

        ctx.fillStyle = "#71717a";
        ctx.font = "800 24px sans-serif";
        ctx.fillText("MEJOR RESULTADO", rightX + 34, row3Y + 58);

        ctx.fillStyle = "#f4f1ea";
        ctx.font = "900 36px sans-serif";
        const topLine = achievement.emojiPrefix
          ? `${achievement.emojiPrefix} ${achievement.headline}`
          : achievement.headline;
        ctx.fillText(topLine, rightX + 34, row3Y + 128);

        if (achievement.tournamentsLine) {
          ctx.fillStyle = "#b85032";
          ctx.font = "700 22px sans-serif";
          ctx.fillText(
            achievement.tournamentsLine,
            rightX + 34,
            row3Y + 178,
            boxW - 68
          );
        }

        ctx.fillStyle = "#52525b";
        ctx.font = "700 28px sans-serif";
        ctx.fillText("www.lacautivatenisypadel.com.ar/wrapped", 96, 1780);
        try {
          const logoImg = new Image();
          logoImg.crossOrigin = "anonymous";
          await new Promise<void>((resolve, reject) => {
            logoImg.onload = () => resolve();
            logoImg.onerror = () => reject();
            logoImg.src = clubIcon.src;
          });

          const targetH = 64;
          const targetW =
            (logoImg.naturalWidth / logoImg.naturalHeight) * targetH;
          ctx.save();
          ctx.globalAlpha = 0.88;
          ctx.drawImage(logoImg, 984 - targetW, 1732, targetW, targetH);
          ctx.restore();
        } catch {
          // Si falla la carga del ícono, se genera la imagen igual
        }
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );

      if (blob) {
        const fileName = `wrapped-2026-${displayName.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
        const file = new File([blob], fileName, { type: "image/png" });

        if (
          typeof navigator !== "undefined" &&
          navigator.canShare &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({ files: [file] });
          return;
        }

        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(downloadUrl);

        if (target === "whatsapp") {
          window.open("https://web.whatsapp.com/", "_blank", "noopener,noreferrer");
        } else {
          window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
        }
      }
    } catch {
      // Cancelado por usuario
    } finally {
      setSharingIg(false);
    }
  };

  // PANTALLA 1: PORTADA PRINCIPAL
  if (!selectedPlayer) {
    return (
      <main className="min-h-screen bg-[#090909] text-[#F4F1EA] px-4 py-10 flex flex-col items-center">
        <div className="w-full max-w-xl">
          <div className="flex flex-col items-center text-center mb-8">
            {!logoError ? (
              <img
                src="/logo.png"
                alt="La Cautiva Tenis y Pádel"
                onError={() => setLogoError(true)}
                className="h-48 w-auto object-contain mb-5"
              />
            ) : (
              <div className="h-16 w-16 mb-5 border border-zinc-700 flex items-center justify-center font-black text-xl tracking-tighter text-[#B85032]">
                LC
              </div>
            )}

            <h1 className="font-serif text-3xl sm:text-4xl font-black uppercase tracking-[0.14em] text-[#F4F1EA]">
              RESUMEN DEL AÑO
            </h1>
            <p className="text-zinc-400 mt-2.5 text-sm">
              Buscá tu nombre para abrir tus números, clásicos y estadísticas 2026.
            </p>
          </div>

          <div className="mb-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Escribí tu nombre o apellido..."
              className="w-full bg-[#111111] border border-zinc-800 px-4 py-3.5 text-sm text-[#F4F1EA] placeholder-zinc-500 focus:outline-none focus:border-[#B85032] transition"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border transition cursor-pointer ${
                  catFilter === cat
                    ? "bg-[#B85032] border-[#B85032] text-white"
                    : "bg-[#111111] border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
                }`}
              >
                {cat === "TODAS" ? "Todas" : `Cat. ${cat}`}
              </button>
            ))}
          </div>

          <div className="divide-y divide-zinc-900 border-t border-b border-zinc-900 max-h-[60vh] overflow-y-auto">
            {filteredPlayers.map((p) => (
              <button
                key={`${p.jugador}-${p.categoria_principal}`}
                onClick={() => handleSelectPlayer(p)}
                className="w-full flex items-center justify-between py-3.5 px-2 hover:bg-[#121212] transition text-left cursor-pointer group"
              >
                <div>
                  <p className="font-bold text-sm sm:text-base text-[#F4F1EA] group-hover:text-[#B85032] transition">
                    {formatPlayerName(p.jugador)}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Categoría {p.categoria_principal} · #{p.ranking_pos} · {p.partidos} partidos
                  </p>
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 group-hover:text-[#F4F1EA] transition">
                  Ver →
                </span>
              </button>
            ))}

{filteredPlayers.length === 0 && (
  <div className="py-10 text-center">
    <p className="text-sm text-zinc-500">
      No encontramos ningún jugador con ese nombre.
    </p>
    <MissingPlayerForm
      initialQuery={search}
      formspreeEndpoint="https://formspree.io/f/xpqpqzdg"
    />
  </div>
)}
          </div>
        </div>
      </main>
    );
  }

  // PANTALLA 2: DIAPOSITIVAS INTERACTIVAS (8 SLIDES)
  const displayPlayerName = formatPlayerName(selectedPlayer.jugador);
  const winRate =
    selectedPlayer.partidos > 0
      ? Math.round((selectedPlayer.ganados / selectedPlayer.partidos) * 100)
      : 0;

  const tercerosPerdidos = Math.max(
    0,
    selectedPlayer.terceros_sets_jugados - selectedPlayer.terceros_sets_ganados
  );

  const atpFlagInfo = resolveAtpFlag(selectedPlayer);
  const achievements = formatAchievements(selectedPlayer);
  const singleClasico =
    selectedPlayer.clasicos.length === 1
      ? parseSingleClasico(selectedPlayer.clasicos[0])
      : null;

  return (
    <main className="min-h-screen bg-black text-[#F4F1EA] flex items-center justify-center p-0 sm:p-4 select-none">
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative w-full h-screen sm:h-[780px] sm:max-w-[420px] bg-[#0B0B0B] sm:border sm:border-zinc-800 flex flex-col justify-between p-6 overflow-hidden touch-pan-y"
      >
        {/* Barras de progreso */}
        <div className="z-20">
          <div className="flex gap-1.5 mb-4">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Diapositiva ${idx + 1}`}
                onClick={() => {
                  setSlideDir(idx >= slideIndex ? "next" : "prev");
                  setSlideIndex(idx);
                }}
                className="h-1 flex-1 bg-zinc-800 overflow-hidden cursor-pointer"
              >
                <div
                  className={`h-full transition-all duration-300 ${
                    idx <= slideIndex ? "w-full bg-[#B85032]" : "w-0"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-extrabold tracking-wider uppercase text-[#B85032] shrink-0">
                La Cautiva 2026
              </span>
              <span className="text-xs text-zinc-600">·</span>
              <span className="text-xs font-medium text-zinc-300 truncate">
                {displayPlayerName}
              </span>
            </div>
            <button
              onClick={handleClearPlayer}
              className="text-[11px] font-semibold px-2.5 py-1 border border-zinc-800 hover:border-zinc-600 text-zinc-300 transition cursor-pointer shrink-0"
            >
              Cambiar
            </button>
          </div>
        </div>

        {/* CONTENIDO DE CADA SLIDE */}
        <div
          key={`${selectedPlayer.jugador}-${slideIndex}`}
          className={`flex-1 flex flex-col justify-center my-3 ${
            slideDir === "next" ? "slide-enter-next" : "slide-enter-prev"
          }`}
        >
          {/* SLIDE 0: PORTADA */}
          {slideIndex === 0 && (
            <div className="text-center flex flex-col items-center">
              <p
                style={{ animationDelay: "60ms" }}
                className="stagger-in text-[11px] uppercase tracking-[0.26em] text-[#7D9B56] font-bold"
              >
                Tu Temporada en Cancha
              </p>

              <h2
                style={{ animationDelay: "180ms" }}
                className="stagger-in text-4xl font-black leading-tight text-[#F4F1EA] mt-4"
              >
                {displayPlayerName}
              </h2>

              <span
                style={{ animationDelay: "340ms" }}
                className="stagger-in text-xs uppercase tracking-[0.22em] text-[#B85032] font-bold mt-8"
              >
                Categoría {selectedPlayer.categoria_principal}
              </span>

              <span
                style={{ animationDelay: "460ms" }}
                className="stagger-in text-6xl font-black text-[#F4F1EA] mt-2 tabular-nums"
              >
                #{selectedPlayer.ranking_pos}
              </span>

              <span
                style={{ animationDelay: "580ms" }}
                className="stagger-in text-xs text-zinc-400 mt-2 tracking-wide"
              >
                {selectedPlayer.leyenda_posicion}
              </span>

              {selectedPlayer.subio_categoria && (
                <p
                  style={{ animationDelay: "700ms" }}
                  className="stagger-in mt-6 text-xs font-bold uppercase tracking-wider text-[#7D9B56] py-2.5 px-4"
                >
                  Ascendiste de categoría este año ({selectedPlayer.categorias_jugadas})
                </p>
              )}
            </div>
          )}

          {/* SLIDE 1: HORAS EN LA CANCHA */}
          {slideIndex === 1 && (
            <div className="space-y-6">
              <div style={{ animationDelay: "60ms" }} className="stagger-in">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85032] font-bold">
                  Horas en la cancha
                </p>
                <h2 className="text-2xl sm:text-3xl font-black leading-snug mt-1 text-[#F4F1EA]">
                  No paraste de pegarle a la pelota.
                </h2>
              </div>

              <div>
                <div
                  style={{ animationDelay: "200ms" }}
                  className="stagger-in py-4 flex items-baseline justify-between"
                >
                  <span className="text-sm text-zinc-400 font-medium">
                    Partidos jugados
                  </span>
                  <span className="text-4xl font-black text-[#F4F1EA] tabular-nums">
                    {selectedPlayer.partidos}
                  </span>
                </div>

                <div
                  style={{ animationDelay: "340ms" }}
                  className="stagger-in py-4 flex items-baseline justify-between"
                >
                  <span className="text-sm text-zinc-400 font-medium">
                    Sets disputados
                  </span>
                  <span className="text-4xl font-black text-[#B85032] tabular-nums">
                    {selectedPlayer.sets}
                  </span>
                </div>

                <div
                  style={{ animationDelay: "480ms" }}
                  className="stagger-in py-4 flex items-baseline justify-between"
                >
                  <span className="text-sm text-zinc-400 font-medium">
                    Games totales
                  </span>
                  <span className="text-4xl font-black text-[#7D9B56] tabular-nums">
                    {selectedPlayer.games}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: RANKING DE PARTIDOS JUGADOS */}
          {slideIndex === 2 && matchesRankingStats && (
            <div className="space-y-4">
              <div style={{ animationDelay: "60ms" }} className="stagger-in">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85032] font-bold">
                  Presencia en el club
                </p>
                <h2 className="text-2xl font-black mt-1 text-[#F4F1EA]">
                  Ranking de Partidos
                </h2>
              </div>

              <div
                style={{ animationDelay: "180ms" }}
                className="stagger-in grid grid-cols-2 gap-2 bg-transparent"
              >
                <div className="p-3.5 bg-[#111111]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    RANKING GENERAL
                  </p>
                  <p className="text-2xl font-black text-[#F4F1EA] mt-1 tabular-nums">
                    #{matchesRankingStats.generalPos}
                    <span className="text-xs font-normal text-zinc-500 ml-1">
                      / {matchesRankingStats.totalGeneral}
                    </span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    En todo el club
                  </p>
                </div>

                <div className="p-3.5 bg-[#111111]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    EN CAT. {selectedPlayer.categoria_principal}
                  </p>
                  <p className="text-2xl font-black text-[#B85032] mt-1 tabular-nums">
                    #{matchesRankingStats.categoryPos}
                    <span className="text-xs font-normal text-zinc-500 ml-1">
                      / {matchesRankingStats.totalCategory}
                    </span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {matchesRankingStats.isTop10Category
                      ? "Top 10 con más partidos"
                      : "Puesto en categoría"}
                  </p>
                </div>
              </div>

              {matchesRankingStats.isTop10Category && (
                <p
                  style={{ animationDelay: "280ms" }}
                  className="stagger-in text-xs font-semibold text-[#7D9B56] border-l-2 border-[#7D9B56] pl-3 py-0.5"
                >
                  Sos el #{matchesRankingStats.categoryPos} jugador con más
                  partidos del año en Categoría{" "}
                  {selectedPlayer.categoria_principal}.
                </p>
              )}

              <div style={{ animationDelay: "380ms" }} className="stagger-in">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  TOP 10 PARTIDOS · CATEGORÍA{" "}
                  {selectedPlayer.categoria_principal}
                </p>
                <div className="max-h-[210px] overflow-y-auto">
                  {matchesRankingStats.top10Category.map((row) => {
                    const isCurrent = row.rawJugador === selectedPlayer.jugador;
                    return (
                      <div
                        key={row.rawJugador}
                        className={`py-1.5 px-2 flex items-center justify-between text-xs ${
                          isCurrent
                            ? "bg-[#B85032]/20 text-[#F4F1EA] font-bold"
                            : "text-zinc-400"
                        }`}
                      >
                        <span className="truncate">
                          <span className="inline-block w-6 text-zinc-500 tabular-nums">
                            {row.pos}.
                          </span>
                          {row.displayJugador}
                        </span>
                        <span className="tabular-nums font-semibold ml-2 shrink-0">
                          {row.partidos} PJ
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: TU RÉCORD */}
          {slideIndex === 3 && (
            <div className="space-y-6">
              <div style={{ animationDelay: "60ms" }} className="stagger-in">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#7D9B56] font-bold">
                  Balance 2026
                </p>
                <h2 className="text-3xl font-black mt-1 text-[#F4F1EA]">
                  Tu Récord
                </h2>
              </div>

              <div
                style={{ animationDelay: "200ms" }}
                className="stagger-in grid grid-cols-2 gap-2 bg-transparent"
              >
                <div className="p-5 text-center bg-[#111111]">
                  <p className="text-4xl font-black text-[#7D9B56] tabular-nums">
                    {selectedPlayer.ganados}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 uppercase tracking-wider font-bold">
                    Ganados
                  </p>
                </div>
                <div className="p-5 text-center bg-[#111111]">
                  <p className="text-4xl font-black text-[#b54848] tabular-nums">
                    {selectedPlayer.perdidos}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 uppercase tracking-wider font-bold">
                    Perdidos
                  </p>
                </div>
              </div>

              <p
                style={{ animationDelay: "340ms" }}
                className="stagger-in text-sm text-zinc-300"
              >
                Efectividad anual:{" "}
                <strong className="text-[#F4F1EA]">{winRate}%</strong> · Mejor
                racha:{" "}
                <strong className="text-[#B85032]">
                  {selectedPlayer.mejor_racha} seguidos
                </strong>
              </p>

              <div
                style={{ animationDelay: "460ms" }}
                className="stagger-in py-4 space-y-1.5"
              >
                <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold">
                  Tu punto más alto
                </p>
                <p className="text-2xl font-black text-[#F4F1EA]">
                  {achievements.emojiPrefix && (
                    <span className="mr-2">{achievements.emojiPrefix}</span>
                  )}
                  {achievements.headline}
                </p>
                {achievements.tournamentsLine && (
                  <p className="text-sm font-bold text-[#B85032]">
                    {achievements.tournamentsLine}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* SLIDE 4: TUS CLÁSICOS */}
          {slideIndex === 4 && (
            <div className="space-y-6">
              <div style={{ animationDelay: "60ms" }} className="stagger-in">
                <p className="text-xs sm:text-sm uppercase tracking-[0.24em] text-[#B85032] font-extrabold">
                  Tus Clásicos 2026
                </p>
                <h2 className="text-3xl sm:text-4xl font-black leading-tight mt-1.5 text-[#F4F1EA]">
                  Los cruces que se repitieron
                </h2>
              </div>

              {selectedPlayer.clasicos.length === 0 ? (
                <div
                  style={{ animationDelay: "200ms" }}
                  className="stagger-in bg-[#111111] p-5 text-base text-zinc-400"
                >
                  No repetiste rivales este año: enfrentaste a todos rivales
                  distintos.
                </div>
              ) : singleClasico ? (
                <div
                  style={{ animationDelay: "200ms" }}
                  className="stagger-in space-y-3"
                >
                  <p className="text-xl sm:text-2xl font-black text-[#F4F1EA]">
                    ⚔️ {singleClasico.headerLine}
                  </p>
                  {singleClasico.matchResults.length > 0 && (
                    <div className="space-y-1.5 pl-7">
                      {singleClasico.matchResults.map((res, idx) => (
                        <p
                          key={idx}
                          className="text-base font-extrabold text-[#B85032]"
                        >
                          {res}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  style={{ animationDelay: "200ms" }}
                  className="stagger-in space-y-4 max-h-[360px] overflow-y-auto"
                >
                  {selectedPlayer.clasicos.map((c, i) => (
                    <div
                      key={i}
                      className="text-lg sm:text-xl font-black text-[#F4F1EA]"
                    >
                      ⚔️ {formatClasicoLine(c)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SLIDE 5: SUPER TIE-BREAKS */}
          {slideIndex === 5 && (
            <div className="space-y-6">
              <div style={{ animationDelay: "60ms" }} className="stagger-in">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85032] font-bold">
                  Definiciones al límite
                </p>
                <h2 className="text-3xl font-black mt-1 text-[#F4F1EA]">
                  Super Tie-Breaks
                </h2>
              </div>

              <div
                style={{ animationDelay: "200ms" }}
                className="stagger-in grid grid-cols-3 gap-2 bg-transparent"
              >
                <div className="p-4 text-center bg-[#111111]">
                  <p className="text-3xl font-black text-[#F4F1EA] tabular-nums">
                    {selectedPlayer.terceros_sets_jugados}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-1">
                    Jugados
                  </p>
                </div>

                <div className="p-4 text-center bg-[#111111]">
                  <p className="text-3xl font-black text-[#7D9B56] tabular-nums">
                    {selectedPlayer.terceros_sets_ganados}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-1">
                    Ganados
                  </p>
                </div>

                <div className="p-4 text-center bg-[#111111]">
                  <p className="text-3xl font-black text-[#b54848] tabular-nums">
                    {tercerosPerdidos}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-1">
                    Perdidos
                  </p>
                </div>
              </div>

              <div
                style={{ animationDelay: "340ms" }}
                className="stagger-in py-4 flex items-center justify-between"
              >
                <span className="text-xs uppercase tracking-wider text-zinc-400 font-bold">
                  Efectividad en 3er set
                </span>
                <span className="text-2xl font-black text-[#B85032] tabular-nums">
                  {selectedPlayer.efectividad_3er_set}
                </span>
              </div>
            </div>
          )}

{slideIndex === 6 && (
  <div className="space-y-6">
    <div style={{ animationDelay: "60ms" }} className="stagger-in">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85032] font-bold">
        Cruce contra la élite
      </p>
      <h2 className="text-3xl font-black mt-1 text-[#F4F1EA]">
        Vs. Top 20
      </h2>
    </div>

    {selectedPlayer.top20_detalle_categorias.length > 1 ? (
      <div className="space-y-3">
        {selectedPlayer.top20_detalle_categorias.map((line, i) => (
          <div
            key={i}
            style={{ animationDelay: `${160 + i * 140}ms` }}
            className="stagger-in bg-[#111111] border-l-2 border-[#B85032] p-4"
          >
            <p className="text-sm font-bold text-[#F4F1EA] leading-snug">
              {line}
            </p>
          </div>
        ))}
      </div>
    ) : (
      <div
        style={{ animationDelay: "180ms" }}
        className="stagger-in space-y-5"
      >
        <p className="text-xl leading-relaxed text-zinc-200">
          Este año jugaste{" "}
          <strong className="text-3xl font-black text-[#F4F1EA] tabular-nums">
            {selectedPlayer.top20_pj}
          </strong>{" "}
          veces contra los mejores 20 de tu categoría{" "}
          <span className="text-[#B85032] font-bold">
            ({selectedPlayer.categoria_principal})
          </span>
          .
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#111111] p-4 text-center">
            <p className="text-4xl font-black text-[#7D9B56] tabular-nums">
              {selectedPlayer.top20_pg}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-1">
              Victorias
            </p>
          </div>
          <div className="bg-[#111111] p-4 text-center">
            <p className="text-4xl font-black text-[#F4F1EA] tabular-nums">
              {selectedPlayer.top20_pj > 0
                ? `${Math.round(
                    (selectedPlayer.top20_pg / selectedPlayer.top20_pj) * 100
                  )}%`
                : "0%"}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-1">
              Efectividad
            </p>
          </div>
        </div>

        {selectedPlayer.top20_mejor_victoria && (
          <div className="pt-2 border-t border-zinc-900">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">
              Tu mejor victoria del año
            </p>
            <p className="text-2xl font-black text-[#FF5F1F] mt-1">
              vs {selectedPlayer.top20_mejor_victoria}
            </p>
          </div>
        )}
      </div>
    )}
  </div>
)}  
{/* SLIDE 7: EVOLUCIÓN EN EL RANKING */}
{slideIndex === 7 && (
  <div className="space-y-5">
    <div style={{ animationDelay: "60ms" }} className="stagger-in">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85032] font-bold">
        Temporada 2026
      </p>
      <h2 className="text-3xl font-black mt-1 text-[#F4F1EA]">
        Tu Evolución en el Ranking
      </h2>
    </div>
    <RankingEvolutionChart data={selectedPlayer.ranking_evolucion} />
  </div>
)}
          {slideIndex === 8 && (
            <div className="text-center space-y-5">
              <p
                style={{ animationDelay: "60ms" }}
                className="stagger-in text-[11px] uppercase tracking-[0.22em] text-[#7D9B56] font-bold"
              >
                Tu espejo en el circuito
              </p>

              <h2
                style={{ animationDelay: "180ms" }}
                className="stagger-in text-xl font-bold text-zinc-200 leading-snug"
              >
                Por tu puesto #{selectedPlayer.ranking_pos} en Cat.{" "}
                {selectedPlayer.categoria_principal}, tu par ATP es:
              </h2>

              <div
                style={{ animationDelay: "300ms" }}
                className="stagger-in mx-auto w-32 h-32 overflow-hidden bg-zinc-900 flex items-center justify-center"
              >
                {!imgError ? (
                  <img
                    src={`/atp/${selectedPlayer.atp_pos}.png`}
                    alt={selectedPlayer.atp_nombre}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-black text-[#B85032]">
                    #{selectedPlayer.atp_pos}
                  </span>
                )}
              </div>

              <div style={{ animationDelay: "420ms" }} className="stagger-in">
                <p className="text-3xl font-black text-[#F4F1EA]">
                  {selectedPlayer.atp_nombre}
                </p>
                <div className="flex items-center justify-center gap-2 mt-2 text-sm text-zinc-300">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {atpFlagInfo.flag}
                  </span>
                  <span>
                    Ranking ATP #{selectedPlayer.atp_pos}
                    {atpFlagInfo.countryName
                      ? ` · ${atpFlagInfo.countryName}`
                      : ""}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 7: TARJETA FINAL */}
          {slideIndex === 9 && (
            <div className="flex flex-col justify-between h-full gap-3">
              <div
                style={{ animationDelay: "60ms" }}
                className="stagger-in flex-1 bg-[#111111] border-t-4 border-t-[#B85032] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={clubIcon.src}
                        alt="La Cautiva"
                        className="h-5 w-5 rounded-sm object-contain shrink-0"
                      />
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-zinc-500">
                        LA CAUTIVA · 2026
                      </span>
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider bg-[#1B1B1B] px-2.5 py-1 text-[#B85032]">
                      CAT. {selectedPlayer.categoria_principal}
                    </span>
                  </div>

                  <h3 className="font-serif text-5xl sm:text-[52px] font-black tracking-tight leading-[1.15] text-[#F4F1EA] mt-3">
                    <span className="block">
                      {displayPlayerName.split(" ")[0]}
                    </span>
                    <span className="block">
                      {displayPlayerName.split(" ").slice(1).join(" ")}
                    </span>
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2.5 my-2">
                  <div className="bg-[#0A0A0A] p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
                      PARTIDOS
                    </p>
                    <p className="text-4xl font-black text-[#F4F1EA] tabular-nums leading-none mt-1.5">
                      {selectedPlayer.partidos}
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-400 mt-1">
                      {selectedPlayer.sets} sets · {selectedPlayer.games} games
                    </p>
                  </div>

                  <div className="bg-[#0A0A0A] p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
                      TU RÉCORD
                    </p>
                    <p className="text-4xl font-black tabular-nums leading-none mt-1.5">
                      <span className="text-[#7D9B56]">
                        {selectedPlayer.ganados}
                      </span>
                      <span className="text-zinc-600 mx-1">-</span>
                      <span className="text-[#b54848]">
                        {selectedPlayer.perdidos}
                      </span>
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-400 mt-1">
                      {winRate}% efectividad
                    </p>
                  </div>

                  <div className="bg-[#0A0A0A] p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
                      MEJOR RACHA
                    </p>
                    <p className="text-4xl font-black text-[#B85032] tabular-nums leading-none mt-1.5">
                      {selectedPlayer.mejor_racha}
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-400 mt-1">
                      victorias seguidas
                    </p>
                  </div>

                  <div className="bg-[#0A0A0A] p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
                      SUPER TIE-BREAK
                    </p>
                    <p className="text-4xl font-black text-[#F4F1EA] tabular-nums leading-none mt-1.5">
                      {selectedPlayer.terceros_sets_ganados}/
                      {selectedPlayer.terceros_sets_jugados}
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-400 mt-1">
                      {selectedPlayer.efectividad_3er_set} efectividad
                    </p>
                  </div>

                  <div className="bg-[#0A0A0A] p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
                      POSICIÓN
                    </p>
                    <p className="text-4xl font-black text-[#B85032] tabular-nums leading-none mt-1.5">
                      #{selectedPlayer.ranking_pos}
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-400 mt-1">
                      del ranking
                    </p>
                  </div>

                  <div className="bg-[#0A0A0A] p-3 flex flex-col justify-between">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-zinc-500">
                      MEJOR RESULTADO
                    </p>
                    <div className="mt-1 space-y-1">
                      <p className="text-sm font-black text-[#F4F1EA] leading-tight">
                        {achievements.emojiPrefix && (
                          <span className="mr-1.5">{achievements.emojiPrefix}</span>
                        )}
                        {achievements.headline}
                      </p>
                      {achievements.tournamentsLine && (
                        <p className="text-[11px] font-semibold text-[#B85032] leading-snug">
                          {achievements.tournamentsLine}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{ animationDelay: "220ms" }}
                className="stagger-in flex flex-col items-center pt-1"
              >
                <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-zinc-500 mb-2">
                  Compartir
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleShareImage(selectedPlayer, "whatsapp")}
                    disabled={sharingIg}
                    aria-label="Compartir en WhatsApp"
                    className="flex items-center gap-2 px-3.5 py-2 bg-[#141414] hover:bg-[#1c1c1c] text-zinc-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    <svg
                      className="w-4 h-4 fill-current text-[#25D366]"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 005.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.8h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.86 9.86 0 01-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 012.9 6.99c0 5.46-4.44 9.9-9.88 9.9zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
                    </svg>
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareImage(selectedPlayer, "instagram")}
                    disabled={sharingIg}
                    aria-label="Compartir en Instagram"
                    className="flex items-center gap-2 px-3.5 py-2 bg-[#141414] hover:bg-[#1c1c1c] text-zinc-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    <svg
                      className="w-4 h-4 fill-current text-[#E1306C]"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    <span>Instagram</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer de navegación */}
        <div className="z-20 pt-3 flex items-center justify-between text-xs text-zinc-400">
          <button
            onClick={prevSlide}
            disabled={slideIndex === 0}
            className="px-3.5 py-2 border border-zinc-800 disabled:opacity-30 hover:border-zinc-600 transition cursor-pointer"
          >
            ← Anterior
          </button>
          <button
            onClick={nextSlide}
            disabled={slideIndex === TOTAL_SLIDES - 1}
            className="px-4 py-2 bg-[#B85032] text-white font-bold disabled:opacity-30 hover:bg-[#c65a3b] transition cursor-pointer"
          >
            Siguiente →
          </button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideNext {
          from {
            opacity: 0;
            transform: translateX(26px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slidePrev {
          from {
            opacity: 0;
            transform: translateX(-26px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes staggerReveal {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .slide-enter-next {
          animation: slideNext 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .slide-enter-prev {
          animation: slidePrev 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .stagger-in {
          opacity: 0;
          animation: staggerReveal 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
          @keyframes drawMeteor {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes popDot {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.meteor-line {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: drawMeteor 3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.meteor-dot {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: popDot 0.35s ease-out forwards;
}
      `}</style>
    </main>
  );
}