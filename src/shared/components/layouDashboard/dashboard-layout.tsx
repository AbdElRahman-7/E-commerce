import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import DashboardWrapper from "./DashboardWrapper";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (!(await isAdmin())) {
    redirect("/");
  }

  return <DashboardWrapper>{children}</DashboardWrapper>;
}
