import Intro from "./Intro";
import { redirectIfAuthenticated } from "@/utils/redirectIfAuthenticated";

// Depends on the session, so it can't be cached
export default async function Home() {
  await redirectIfAuthenticated();

  return (
    <main>
      <Intro />
    </main>
  );
}
