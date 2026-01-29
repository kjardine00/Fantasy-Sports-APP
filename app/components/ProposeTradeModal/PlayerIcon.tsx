"use client";

import Image from "next/image";
import { getPlayerIcon } from "@/lib/constants/assets";

export interface PlayerIconProps {
  name: string;
  size: number;
}

const PlayerIcon = ({ name, size }: PlayerIconProps) => {
  const src = getPlayerIcon(name);
  if (!src) {
    return (
      <div
        className="shrink-0 grid place-items-center opacity-50"
        style={{ width: size, height: size }}
      >
        <span className="text-xs">?</span>
      </div>
    );
  }
  return (
    <div className="shrink-0" style={{ width: size, height: size }}>
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export default PlayerIcon;
