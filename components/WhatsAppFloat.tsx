"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/lib/site";
import { MenuIcon, WhatsAppIcon } from "./Icons";

const STORAGE_KEY = "apz-burbuja-whatsapp";
const SHOW_AFTER = 6000;
const HIDE_AFTER = 8000;

function alreadyShown() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markShown() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Sin almacenamiento (modo privado, etc.): se muestra igual una vez por visita.
  }
}

export default function WhatsAppFloat() {
  const [seen, setSeen] = useState(false);
  const [bubble, setBubble] = useState(false);

  // Burbuja "¿Hablamos?": aparece una sola vez por persona y se va sola.
  useEffect(() => {
    if (alreadyShown()) return;
    let hideTimer: ReturnType<typeof setTimeout>;
    const showTimer = setTimeout(() => {
      markShown();
      setSeen(true);
      setBubble(true);
      hideTimer = setTimeout(() => setBubble(false), HIDE_AFTER);
    }, SHOW_AFTER);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-40 md:bottom-8 md:right-8">
      <div
        role="status"
        aria-hidden={!bubble}
        className={`absolute bottom-full right-0 mb-3 w-max max-w-[15rem] origin-bottom-right transition-[opacity,transform,visibility] duration-300 ${
          bubble ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-2 scale-95 opacity-0"
        }`}
      >
        {seen && (
          <div className="relative rounded-2xl bg-white py-3 pl-4 pr-10 text-sm text-tinta shadow-suave-lg">
            <p className="font-bold text-vino">¿Hablamos? 👋🏻</p>
            <p>Consultame lo que quieras por WhatsApp.</p>
            <button
              type="button"
              onClick={() => setBubble(false)}
              aria-label="Cerrar mensaje"
              className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full text-tinta/60 hover:bg-rosa-claro hover:text-vino"
            >
              <MenuIcon open className="h-4 w-4" />
            </button>
            <span aria-hidden="true" className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 bg-white" />
          </div>
        )}
      </div>

      <a
        href={waLink()}
        data-umami-event="Clic WhatsApp" data-umami-event-ubicacion="Botón flotante"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
        onClick={() => setBubble(false)}
        className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#1F7A4D] text-white shadow-suave-lg transition hover:-translate-y-1 hover:scale-105 md:h-16 md:w-16"
      >
        <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30 [animation-duration:2.5s]" />
        <WhatsAppIcon className="relative h-7 w-7 md:h-8 md:w-8" />
        {!bubble && (
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-bold text-vino opacity-0 shadow-suave transition group-hover:opacity-100 md:block">
            ¿Hablamos?
          </span>
        )}
      </a>
    </div>
  );
}
