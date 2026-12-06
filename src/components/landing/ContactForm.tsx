"use client";

import { useState } from "react";
import { inputClass } from "@/components/auth/AuthShell";

export const WHATSAPP = "573151695638";
const label = "block text-sm font-medium text-white/85";
const field = `${inputClass} mt-1 border-white/20 bg-white/10 font-normal text-white placeholder:text-white/50 focus:border-aqua focus:ring-aqua/30`;

export default function ContactForm() {
  const [f, setF] = useState({ nombre: "", telefono: "", mensaje: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = `Hola, quiero digitalizar mi catálogo.\n\n*Nombre/Empresa:* ${f.nombre}\n*WhatsApp:* ${f.telefono}\n*Productos:* ${f.mensaje}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-lg space-y-4 text-left">
      <label className={label}>Nombre o empresa
        <input required className={field} placeholder="Ej: Distribuciones López" value={f.nombre} onChange={set("nombre")} />
      </label>
      <label className={label}>Tu WhatsApp
        <input required type="tel" className={field} placeholder="+57 300 123 4567" value={f.telefono} onChange={set("telefono")} />
      </label>
      <label className={label}>¿Qué productos vendes?
        <textarea required rows={3} className={field} placeholder="Cuéntanos qué vendes y cuántos productos tienes" value={f.mensaje} onChange={set("mensaje")} />
      </label>
      <button type="submit" className="w-full cursor-pointer rounded-lg bg-aqua px-4 py-3 text-sm font-semibold text-ink transition hover:brightness-95">
        Escribirnos por WhatsApp
      </button>
    </form>
  );
}
