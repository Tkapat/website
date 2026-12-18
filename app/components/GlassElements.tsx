"use client";

import GlassBase, { type GlassSurfaceProps } from "./GlassBase";

const GlassElements: React.FC<GlassSurfaceProps> = (props) => (
  <GlassBase
    width={200}
    height={80}
    borderRadius={20}
    borderWidth={0.5}
    brightness={50}
    opacity={0.93}
    blur={11}
    displace={0}
    backgroundOpacity={0}
    saturation={1}
    distortionScale={-250}
    redOffset={0}
    greenOffset={0}
    blueOffset={0}
    xChannel="R"
    yChannel="G"
    mixBlendMode="plus-lighter"
    {...props}
  />
);

export default GlassElements;
