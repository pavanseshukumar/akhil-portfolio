"use client";

import { choose } from "@/lib/paper/store";

// Pointing at the address turns the whole flock yellow.
export default function EmailLink({ email }: { email: string }) {
  const on = () => choose({ email: true }), off = () => choose({ email: false });
  return <a className="mail" href={`mailto:${email}`} onPointerEnter={on} onPointerLeave={off} onFocus={on} onBlur={off}>{email}</a>;
}
