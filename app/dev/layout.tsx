import { redirect } from "next/navigation";
import { getDevUserIfAllowed } from "@/lib/dev-auth";

export default async function DevLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getDevUserIfAllowed();
  if (!user) {
    redirect("/");
  }
  return <>{children}</>;
}
