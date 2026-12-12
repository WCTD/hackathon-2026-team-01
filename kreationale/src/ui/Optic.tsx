import type { PointerEvent, ReactNode } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  target?: "device" | "cloud";
  children?: ReactNode;
};

function tilt({ pointerType, currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
  if (pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = currentTarget.getBoundingClientRect();
  const x = (clientX - box.left) / box.width - .5;
  const y = (clientY - box.top) / box.height - .5;
  currentTarget.style.setProperty("--tilt", `${-y * 9}deg`);
  currentTarget.style.setProperty("--turn", `${x * 11}deg`);
}

function reset({ currentTarget }: PointerEvent<HTMLElement>) {
  currentTarget.style.removeProperty("--tilt");
  currentTarget.style.removeProperty("--turn");
}

export function Optic({ src, alt, target, children, className = "" }: Props) {
  return (
    <figure className={`art ${className}`} data-route={target} onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
      <img src={src} alt={alt} width={1024} height={1024} loading="lazy" decoding="async" />
      {children}
    </figure>
  );
}
