import { ImageResponse } from "next/og";
import { planeMark } from "@/lib/paper/mark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  // eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain img
  return new ImageResponse(<img src={planeMark} width={64} height={64} alt="" />, { ...size });
}
