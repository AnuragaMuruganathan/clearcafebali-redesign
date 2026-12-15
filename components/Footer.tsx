import Image from "next/image";
import { CAFE, NAV } from "@/lib/site";
import { Facebook, Instagram, Mail, Tiktok, Whatsapp } from "./icons";

const LINKS = [
  { href: `https://wa.me/${CAFE.whatsapp}`, name: `WhatsApp ${CAFE.phone}`, Icon: Whatsapp },
  { href: `mailto:${CAFE.email}`, name: `Email ${CAFE.email}`, Icon: Mail },
  { href: CAFE.instagram, name: "Instagram", Icon: Instagram },
  { href: CAFE.facebook, name: "Facebook", Icon: Facebook },
  { href: CAFE.tiktok, name: "TikTok", Icon: Tiktok },
];

/** The base of the logo: plum, magenta and orchid. */
export function Footer() {
  return (
    <footer className="on-dark grid grid-cols-[auto_1fr] bg-magenta text-[17px] text-white lg:h-(--footer-h) lg:grid-cols-[auto_1fr_auto]">
      <a href="#home" aria-label="Clear Cafe, back to the top" className="flex items-center bg-plum px-(--gutter) py-4 lg:py-0">
        <Image src="/brand/logo.png" alt="" width={300} height={380} className="h-20 w-auto" />
      </a>
      <div className="order-3 col-span-2 flex flex-col justify-center px-(--gutter) py-4 lg:order-none lg:col-span-1 lg:py-0 lg:pr-3 lg:pl-6 xl:pl-9">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 lg:gap-x-5 xl:gap-x-7">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="flex min-h-11 items-center hover:underline">
              {n.label}
            </a>
          ))}
        </nav>
        <p className="text-[15px]">© 2026 Clear Cafe Ubud. All rights reserved.</p>
      </div>
      <ul className="order-2 flex items-center justify-evenly bg-orchid px-1 text-ink lg:order-none lg:px-4 xl:px-8">
        {LINKS.map(({ href, name, Icon }) => (
          <li key={name}>
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className="flex size-11 sm:size-12 items-center justify-center rounded-xl transition-colors hover:bg-white/30">
              <Icon />
              <span className="sr-only">{name}</span>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
