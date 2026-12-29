import type { SVGProps } from "react";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const Icon = (p: SVGProps<SVGSVGElement>) => <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" {...p} />;

export const Mark = () => (
  <svg className="mark" width="38" height="24" viewBox="0 0 38 24" aria-hidden="true" focusable="false">
    <path d="M6 18C17 18 19 6 32 6" fill="none" stroke="var(--blue)" strokeWidth="4" />
    <circle cx="6" cy="18" r="4.5" fill="var(--yellow)" stroke="var(--blue)" strokeWidth="2.6" />
    <circle cx="32" cy="6" r="4.5" fill="var(--yellow)" stroke="var(--blue)" strokeWidth="2.6" />
  </svg>
);
export const Chevron = () => <Icon {...stroke} strokeWidth={3} strokeLinecap="butt" strokeLinejoin="miter"><path d="m4 7 6 6 6-6" /></Icon>;
export const Close = () => <Icon {...stroke}><path d="m5 5 10 10M15 5 5 15" /></Icon>;
export const Outward = () => <Icon {...stroke} width="14" height="14"><path d="M6 14 14 6M7.5 6H14v6.5" /></Icon>;

export const Found = () => (
  <Icon><circle cx="10" cy="10" r="10" fill="currentColor" /><path d="m5.6 10.3 3 3 5.8-6.2" fill="none" stroke="#fff" strokeWidth="2.4" /></Icon>
);
export const Depends = () => <Icon {...stroke}><path d="M10 18v-6M10 12C10 8 4 8 4 3M10 12c0-4 6-4 6-9" /></Icon>;
export const NotFound = () => <Icon><circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeDasharray="3 2.4" /></Icon>;
