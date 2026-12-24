import { redirectIfAuthenticated } from "@/utils/redirectIfAuthenticated";

export default async function RegisterLayout({ children }: { children: React.ReactNode }) {
  await redirectIfAuthenticated();

  return <>{children}</>;
}
