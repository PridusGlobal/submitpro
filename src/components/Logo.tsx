import Image from "next/image";
import Link from "next/link";
import logo from "../../public/logo.png";

// The SubmitPro logo (gradient S with arrow, "Submit" in white, "Pro" in gradient). Made for dark backgrounds.
export default function Logo({ href = "/", height = 34 }: { href?: string; height?: number }) {
  return (
    <Link href={href} className="logo" aria-label="SubmitPro home">
      <Image src={logo} alt="SubmitPro" height={height} style={{ width: "auto", height }} priority />
    </Link>
  );
}
