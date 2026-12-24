import { redirectIfAuthenticated } from "@/utils/redirectIfAuthenticated";

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
  await redirectIfAuthenticated();

  return <>{children}</>;
}
