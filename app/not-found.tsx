import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-6 py-24 md:px-12">
      <p className="text-xs uppercase tracking-[0.2em] text-accent">404</p>
      <h1 className="mt-3 text-4xl font-semibold">This orbit is not on the map.</h1>
      <Link href="/" className="mt-6 inline-block text-accent">
        Return home
      </Link>
    </div>
  );
}
