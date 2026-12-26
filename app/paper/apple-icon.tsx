import { ImageResponse } from "next/og";
import { planeMark } from "@/lib/paper/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain img
  return new ImageResponse(<img src={planeMark} width={180} height={180} alt="" />, { ...size });
}
