import Link from "next/link";
import { BoltIcon } from "@/components/icons";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-volt text-ink shadow-[0_0_28px_rgba(201,247,90,0.22)] transition group-hover:shadow-[0_0_36px_rgba(201,247,90,0.38)]">
        <BoltIcon className="h-5 w-5" />
      </span>
      <span className="font-display text-[19px] font-bold leading-none tracking-tight text-white">
        VOLT<span className="text-volt">.</span>
      </span>
    </Link>
  );
}
