import type { SiteImage } from "@/lib/homeContent";
import styles from "./SectionImage.module.css";

type Props = {
  image: SiteImage;
  alt?: string;
  /** circle: profile photo · icon: small card picture · default: natural shape */
  shape?: "natural" | "circle" | "icon";
};

/** An admin-uploaded picture standing in for a section's built-in illustration. */
export default function SectionImage({ image, alt = "", shape = "natural" }: Props) {
  return (
    // Remote upload of unknown size in a static export — next/image adds nothing.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image.url} alt={alt} className={`${styles.image} ${styles[shape]}`} decoding="async" />
  );
}
