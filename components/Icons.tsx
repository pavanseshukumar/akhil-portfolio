const box = { viewBox: "0 0 20 20", width: 20, height: 20, fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Check = () => <svg {...box}><path d="M4 10.5 8.2 15 16 5.5" /></svg>;
export const Cross = () => <svg {...box}><path d="m5 5 10 10M15 5 5 15" /></svg>;
export const Arrow = ({ back = false }) => <svg {...box} width={22} height={22} style={back ? { rotate: "180deg" } : undefined}><path d="M3 10h13M11 4.5 16.5 10 11 15.5" /></svg>;
export const Swap = () => <svg {...box}><path d="M3 7h13M12.5 3.5 16 7M17 13H4M7.5 16.5 4 13" /></svg>;
export const Out = () => <svg {...box}><path d="M6 14 14 6M7.5 6H14v6.5" /></svg>;
