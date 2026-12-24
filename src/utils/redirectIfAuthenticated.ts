import { redirect } from "next/navigation";
import { auth } from "@/app/auth";

// For pages that only make sense when logged out (home, login, register)
export async function redirectIfAuthenticated(): Promise<void> {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/dashboard");
  }
}
