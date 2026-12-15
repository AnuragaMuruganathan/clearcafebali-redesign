import Link from "next/link";

export default function NotFound() {
  return (
    <section className="last-frame flex flex-col items-start justify-center bg-lime px-(--gutter) py-16">
      <h1 className="max-w-[11em] text-display">That page is not here</h1>
      <Link href="/" className="btn btn-ink mt-7">
        Go to the cafe
      </Link>
    </section>
  );
}
