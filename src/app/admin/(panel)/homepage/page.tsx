import type { Metadata } from "next";
import HomepageManager from "@/components/admin/HomepageManager";

export const metadata: Metadata = {
  title: "Homepage — CAIE-BIOLOGY Admin",
};

export default function HomepagePage() {
  return <HomepageManager />;
}
