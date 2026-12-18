"use client";

import GlassBase, { type GlassSurfaceProps } from "./GlassBase";

const GlassSurface: React.FC<GlassSurfaceProps> = (props) => (
  <GlassBase borderWidth={0.05} brightness={50} opacity={0.93} blur={10} displace={0.5} {...props} />
);

export default GlassSurface;
