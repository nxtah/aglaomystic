"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** next/image yang memudar masuk saat file gambar benar-benar selesai dimuat. */
export function FadeImage({ className = "", ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  return <Image {...props} alt={props.alt} data-loaded={loaded} onLoad={() => setLoaded(true)} className={`img-fade ${className}`} />;
}
