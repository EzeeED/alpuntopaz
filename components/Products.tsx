"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, PRODUCTS } from "@/lib/products";
import ProductCard from "./ProductCard";
import SectionTitle from "./SectionTitle";
import Reveal from "./Reveal";

type Category = (typeof CATEGORIES)[number];

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const filterBy = (cat: Category) => (cat === "Todos" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat));

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Products() {
  // `active` es el botón marcado; `shown` el filtro aplicado (cambia después de que salen las tarjetas).
  const [active, setActive] = useState<Category>("Todos");
  const [shown, setShown] = useState<Category>("Todos");
  const items = useRef(new Map<string, HTMLLIElement>());
  const prevRects = useRef<Map<string, DOMRect> | null>(null);
  const token = useRef(0);

  const filtered = useMemo(() => filterBy(shown), [shown]);
  const shownRef = useRef(shown);
  shownRef.current = shown;

  function select(cat: Category) {
    if (cat === active) return;
    setActive(cat);
    const run = ++token.current;
    if (reducedMotion()) return setShown(cat);

    const nextIds = new Set(filterBy(cat).map((p) => p.id));
    const leaving = [...items.current].filter(([id]) => !nextIds.has(id)).map(([, el]) => el);

    const commit = () => {
      if (run !== token.current) return;
      if (cat === shownRef.current) {
        // Volvió al filtro que ya estaba: solo deshacer el desvanecimiento.
        items.current.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
        return;
      }
      prevRects.current = new Map([...items.current].map(([id, el]) => [id, el.getBoundingClientRect()]));
      setShown(cat);
    };

    if (!leaving.length) return commit();
    // Las tarjetas que no corresponden se desvanecen antes de reacomodar.
    const anims = leaving.map((el) =>
      el.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.96)" }], {
        duration: 180,
        easing: "ease-in",
        fill: "forwards",
      })
    );
    Promise.all(anims.map((a) => a.finished)).then(commit, commit);
  }

  // Técnica FLIP: las que quedan se deslizan desde su lugar anterior; las nuevas aparecen.
  useLayoutEffect(() => {
    const before = prevRects.current;
    if (!before) return;
    prevRects.current = null;
    let n = 0;
    items.current.forEach((el, id) => {
      el.getAnimations().forEach((a) => a.cancel());
      const prev = before.get(id);
      if (prev) {
        const now = el.getBoundingClientRect();
        const dx = prev.left - now.left;
        const dy = prev.top - now.top;
        if (dx || dy) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
            duration: 420,
            easing: EASE,
          });
        }
      } else {
        el.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], {
          duration: 320,
          delay: Math.min(n++, 6) * 40,
          easing: EASE,
          fill: "backwards",
        });
      }
    });
  }, [shown]);

  return (
    <section id="productos" aria-labelledby="productos-titulo" className="section">
      <SectionTitle id="productos-titulo" eyebrow="Hecho con mis manos" title="Productos">
        Algunas de las piezas que tejo. Todas se pueden hacer en los colores y tamaños que prefieras.
      </SectionTitle>

      <div role="group" aria-label="Filtrar productos por categoría" className="-mx-5 mb-10 overflow-x-auto px-5 no-scrollbar">
        <div className="flex w-max gap-2 sm:mx-auto sm:w-auto sm:flex-wrap sm:justify-center">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={active === cat}
              onClick={() => select(cat)}
              data-umami-event="Filtro productos"
              data-umami-event-categoria={cat}
              className={`rounded-full border-2 px-5 py-2 font-semibold transition ${
                active === cat
                  ? "border-vino bg-vino text-white shadow-suave"
                  : "border-rosa-claro bg-white text-tinta hover:border-rosa hover:text-vino"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Mostrando {filtered.length} productos{shown !== "Todos" ? ` de ${shown}` : ""}.
      </p>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {filtered.map((product, i) => (
          <li
            key={product.id}
            ref={(el) => {
              if (el) items.current.set(product.id, el);
              else items.current.delete(product.id);
            }}
          >
            <Reveal className="h-full" delay={(i % 3) * 80}>
              <ProductCard product={product} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
