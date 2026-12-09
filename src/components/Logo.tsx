import Image from "next/image";
import Link from "next/link";
import logo from "../../public/logo-dark@4x.png";

// The SubmitPro logo (gradient S with arrow, "Submit" in navy, "Pro" in gradient). Made for light backgrounds.
// Served as-is at 4x the shown size (no resizing or recompression), so it stays sharp on high-density screens.
export default function Logo({ href = "/", height = 34 }: { href?: string; height?: number }) {
  // The file is trimmed of the old empty margin, so it is shown a little shorter to keep the same visual size
  const h = Math.round(height * 0.92);
  return (
    <Link href={href} className="logo" aria-label="SubmitPro home">
      <Image src={logo} alt="SubmitPro" height={h} style={{ width: "auto", height: h }} unoptimized priority />
    </Link>
  );
}
