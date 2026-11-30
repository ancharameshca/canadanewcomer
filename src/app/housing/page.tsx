import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Rental Housing — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Rental Housing"
      blurb="Find your first home in Calgary — neighbourhoods, costs, tenant rights, and tips."
    />
  );
}
