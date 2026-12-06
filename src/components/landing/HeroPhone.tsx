"use client";

import Image from "next/image";
import { useRef } from "react";

// Inclinación 3D con CSS: reposo levemente girado, sigue el puntero en pantallas con mouse.
const REST = { x: 4, y: -10 };

export default function HeroPhone() {
  const ref = useRef<HTMLDivElement>(null);

  const tilt = (x: number, y: number) => {
    if (ref.current) ref.current.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
  };

  return (
    <div
      className="rise mx-auto w-full max-w-[340px] [perspective:1200px]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt(REST.x - py * 10, REST.y + px * 18);
      }}
      onPointerLeave={() => tilt(REST.x, REST.y)}
    >
      <div
        ref={ref}
        className="transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `rotateX(${REST.x}deg) rotateY(${REST.y}deg)` }}
      >
        <Image
          src="/landing/hero-celular.webp"
          alt="Catálogo de Flystock abierto en un iPhone: lista de productos con foto, nombre y precio"
          width={860}
          height={1458}
          priority
          sizes="(max-width: 640px) 80vw, 340px"
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}
