"use client";

import { useState, useEffect } from "react";

interface MissingPlayerFormProps {
  initialQuery: string;
  formspreeEndpoint: string; // Ej: "https://formspree.io/f/tu_id"
}

export function MissingPlayerForm({
  initialQuery,
  formspreeEndpoint,
}: MissingPlayerFormProps) {
  const [open, setOpen] = useState(false);
  const [nombre, setNombre] = useState(initialQuery);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  // Si cambia la búsqueda, actualiza el nombre prellenado
  useEffect(() => {
    setNombre(initialQuery);
  }, [initialQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) return;

    setStatus("sending");
    try {
      const res = await fetch(formspreeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `[Wrapped 2026] Jugador no encontrado: ${nombre.trim()}`,
          tipo: "Solicitud Wrapped 2026",
          nombre_buscado: nombre.trim(),
          email: email.trim(),
        }),
      });

      if (res.ok) {
        setStatus("sent");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-center text-sm text-green-300">
        <p className="font-semibold">¡Listo, ya recibimos tu solicitud!</p>
        <p className="mt-1 text-xs text-neutral-300">
          Probá buscar solo por tu apellido mientras tanto. Si no estás, te sumamos y te avisamos por mail.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col items-center">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg border border-orange-500/50 bg-orange-500/10 px-4 py-2 text-sm font-medium text-orange-400 transition hover:bg-orange-500/20"
        >
          ¿No aparecés? Avisanos
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm space-y-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-left"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-orange-400">
            Solicitar mi Wrapped 2026
          </p>

          <div>
            <label className="mb-1 block text-xs text-neutral-400">
              Nombre y apellido
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Juan Pérez"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-neutral-400">
              Tu mail (para avisarte)
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@mail.com"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:border-orange-500 focus:outline-none"
            />
          </div>

          {status === "error" && (
            <p className="text-xs text-red-400">
              Hubo un problema al enviar. Intentá de nuevo en unos segundos.
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={status === "sending"}
              className="flex-1 rounded-lg bg-orange-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:opacity-50"
            >
              {status === "sending" ? "Enviando..." : "Enviar"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-neutral-800 px-3 py-2 text-sm text-neutral-400 transition hover:text-white"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}