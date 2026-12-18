import type { Painting } from "./types";

/**
 * Sketch / painting gallery. Source scans live in collection/paintings and are
 * served only as pre-optimised WebP derivatives from public/paintings.
 */
export const paintings: Painting[] = [
  {
    slug: "portrait-study-01",
    width: 717,
    height: 900,
    blur: "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAABwAwCdASoQABQAPu1iqU2ppaOmMAgBMB2JaQAAW+/Fdyjz2UAA/vQl90Hp6sI6k8pH65IWXGtSGiS16mqTpmp1DEssEr1uFwAAAA==",
  },
  {
    slug: "still-water",
    width: 900,
    height: 484,
    blur: "data:image/webp;base64,UklGRoQAAABXRUJQVlA4IHgAAAAQBACdASoUAAsAPu1iqU2ppaOiMAgBMB2JQBOgBA+jBVgHhosIr8QLwAD+q99sCJuKgt4Y6QreN3hVtW1rTSVVWbS8nLTNg8B1gxADCL1yPQU6Xz2GERovcYod0FjAG1uJURn9S+QTQHJ5mBx7BkqmGgCmJ7gwAAA=",
  },
  {
    slug: "river-path",
    width: 900,
    height: 675,
    blur: "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAACwAwCdASoUAA8APu1iqU2ppaOiMAgBMB2JYgAAO0nOnW+oGwcP4AD+vaP/eAtK0RDJmYdyZjXnDuJeLJKrBuf1ecxl5f14LEUvhPEsC0LpVT35725W42jBlLK/jqRxiEEgcRHPWY2+KklvZzB2xGr4qlDUcuLgAMBGUxqAAAA=",
  },
  {
    slug: "riverside",
    width: 900,
    height: 675,
    blur: "data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAABQBACdASoUAA8APu1iqU2ppaOiMAgBMB2JagCsICXDGITk4sspiN4W55aAAP5yNJbl+/lc3ChXHDbPj13QEL5Zac7Eln+p2gng004g/Q3yyMedlAvwyIQZkKHGan6/3Aq1XG/HqEEdkC2S3usfmxgWUAA=",
  },
  {
    slug: "inner-eye",
    width: 900,
    height: 900,
    blur: "data:image/webp;base64,UklGRqAAAABXRUJQVlA4IJQAAABwBQCdASoUABQAPu1usFIppiSiqAgBMB2JZwDLpywAxddJ6AnoewT8/XgCzqiz2XoLPx4AAP66F2M+jGU2KbMtVtwGzHsHSdkziips3g9vdQrsjowJYKDanHFDid6QE6GU3lInlahAd5ulagmJmkpY+plTw+ag/oRUG3ZVVPS4Vwq0dq1HlfBWk9fT47hZhlcnHAAA",
  },
  {
    slug: "dying-heart-of-the-world",
    title: "Dying Heart of the World",
    width: 689,
    height: 900,
    blur: "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAACwAwCdASoPABQAPu1kqU2ppaOiMAgBMB2JaQAAUWSR0cex9jAQAAD+9DLdInGhBac5x18Fwh6zWnlluks2c3IdgAA=",
  },
  {
    slug: "bond",
    width: 675,
    height: 900,
    blur: "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAADQAwCdASoPABQAPu1iqU2ppaOiMAgBMB2JaQAD5VkWHupCFt9UGvAA4nvWfFATulngt04/JClF0+6dw0vFMOISYPqvBH7RBv4+DwlzacehiWM2iGGW5PvxonOeG9s9RgNj0wsjBy20+2ZyK/PRCPJss+k12pawB7v0+irYSmBJzqbtAMcgAAAA",
  },
  {
    slug: "portrait-study-02",
    width: 900,
    height: 818,
    blur: "data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAADwBACdASoUABIAPu1ur1IppiQjqAgBMB2JaQAAKhXcOIxUnES//QMH5iKBCqag5AAA/n4DPkRujy71yhR6ADvGVOgAp4F7LltQZGTk1wkKcOgf+pBTtOxPSJMWmmSeoNxs3avCxqIITj97OE4+0ySSMJDHfXDl3l+ri2Z8rllfTx2cx+/sqZ7xcTwLoRVy6W6gAA==",
  },
  {
    slug: "sage",
    width: 630,
    height: 900,
    blur: "data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAAAwBACdASoOABQAPu1iqU2ppaOiMAgBMB2JaQAD5XIGyI44iSzxrrPkw4AA/u0Mew8Yz4JdvvOz1tTpo0EbBj7OC1h+MPq9zbGIW+jMXIzSW6tYi9UmHYjUaSBITpP76xBH414dAbfgf9wIE9MkqOJFoxK+BfHv18LUh0bGQAAAAA==",
  },
  {
    slug: "reflection",
    width: 900,
    height: 706,
    blur: "data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAAAwBACdASoUABAAPu1iqU2ppaOiMAgBMB2JaQAD5MnEXWEoKx6Q/+BxJfAA/tBHumAdhfhpo4mVqKI3BSndAaTxuI7bk+Q6vMLzN/N6KmS357fQR/rvBDTm59IWTt2GJiiuq6g3VphkJfpLpfTkaMbDR45slXGXwqRXWpmq6fhFNgrVYnept/B5YAA=",
  },
  {
    slug: "wings-of-mind",
    title: "Wings of Mind",
    width: 720,
    height: 900,
    blur: "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAwCdASoQABQAPu1iqU2ppaQiMAgBMB2JaQAASqbZve4rIdBm38AA/u7m8wqgYTO3JCA1aAsJpmJREUFheQbY13c5ybQTfuIU445ki/Dv/oAAAAA=",
  },
  {
    slug: "sketch-study",
    width: 600,
    height: 900,
    blur: "data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAAAQBACdASoNABQAPu1kqU2ppaQiMAgBMB2JaQAAW/Efm45giW9+ZRruAAD+5YshhaYuWiXC6Azy85vd2HabpMHhqIGMYRLqUawefaO5zHfbP/GAlTAbJ8eHVRukCXzxdw/j3L1W/QAAAA==",
  },
];
