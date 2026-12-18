import {
  Ubuntu,
  Monoton,
  Leckerli_One,
  Audiowide,
  Poiret_One,
  Instrument_Serif,
} from "next/font/google";
import localFont from "next/font/local";

export const ubuntu = Ubuntu({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

export const ubuntulight = Ubuntu({
    subsets: ["latin"],
    weight: "300",
    display: "swap",
});

export const ubuntumd = Ubuntu({
    subsets: ["latin"],
    weight: "500",
    display: "swap",
});

export const ubuntubold = Ubuntu({
    subsets: ["latin"],
    weight: "700",
    display: "swap",
});

export const monoton = Monoton({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

export const leckerli = Leckerli_One({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

export const audiowide = Audiowide({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

export const poiret = Poiret_One({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

export const casko = localFont({
    src: "../fonts/CaskoLuxuryDemo-Regular.otf",
    display: "swap",
    variable: "--font-casko",
});

export const instrument = Instrument_Serif({
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});
