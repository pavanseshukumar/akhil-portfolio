import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0e0d0c",
          borderRadius: 14,
          border: "3px solid #39ff14",
          color: "#39ff14",
          fontSize: 38,
          fontWeight: 800,
          fontFamily: "monospace",
          letterSpacing: -3,
        }}
      >
        A_
      </div>
    ),
    { ...size },
  );
}
