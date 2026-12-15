import { redirect } from "next/navigation";

// The dashboard layout sends logged-out users on to /login.
export default function Home() {
  redirect("/dashboard");
}
