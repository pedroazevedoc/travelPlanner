import type { CSSProperties } from "react";
import Image from "next/image";

import type { DestinationItem } from "./destinations-data";

export interface DestinationsGalleryProps {
  destinations: DestinationItem[];
  /** Duração base de um ciclo completo em segundos. */
  duration?: number;
}

const COLUMN_COUNT = 5;
const DEFAULT_DURATION = 42;

export function DestinationsGallery({
  destinations,
  duration = DEFAULT_DURATION,
}: DestinationsGalleryProps) {
  const safeDuration =
    Number.isFinite(duration) && duration > 0 ? duration : DEFAULT_DURATION;

  const itemsPerColumn = Math.max(3, Math.ceil(destinations.length / 2));

  // Cada coluna recebe uma sequência deslocada de destinos (igual ao prompt original).
  const columns = Array.from({ length: COLUMN_COUNT }, (_, columnIndex) =>
    Array.from(
      { length: itemsPerColumn },
      (_, imageIndex) =>
        destinations[(columnIndex * 2 + imageIndex) % destinations.length],
    ).filter((item): item is DestinationItem => Boolean(item)),
  );

  return (
    <section
      id="destinos"
      aria-label="Galeria de destinos turísticos em movimento"
      className="hero-gallery"
    >
      {/* Viewport: perspectiva + máscara de fade (não anima) */}
      <div className="hero-gallery-viewport">
        {/* Plano: apenas a inclinação 3D (não anima) */}
        <div className="hero-gallery-plane" aria-hidden="true">
          {columns.map((column, columnIndex) => (
            // Coluna: apenas o movimento vertical. Pares sobem, ímpares descem.
            <div
              key={columnIndex}
              className={
                columnIndex % 2 === 1
                  ? "hero-gallery-column hero-gallery-column-down"
                  : "hero-gallery-column"
              }
              style={
                {
                  "--gallery-duration": `${safeDuration + columnIndex * 5}s`,
                  "--gallery-delay": `${-columnIndex * 9 - 8}s`,
                } as CSSProperties
              }
            >
              {/* Dois grupos idênticos para o loop contínuo de 0 a -50% */}
              {[0, 1].map((copy) => (
                <div className="hero-gallery-group" key={copy}>
                  {column.map((item, index) => (
                    <div
                      key={`${copy}-${index}-${item.src}`}
                      className="hero-gallery-card"
                    >
                      <Image
                        src={item.src}
                        alt=""
                        width={640}
                        height={440}
                        sizes="(max-width: 640px) 260px, (max-width: 900px) 330px, (min-width: 1700px) 455px, 385px"
                        loading="eager"
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <ul className="sr-only">
        {destinations.map((destination) => (
          <li key={destination.src}>
            {destination.city}, {destination.country} — {destination.alt}
          </li>
        ))}
      </ul>
    </section>
  );
}
