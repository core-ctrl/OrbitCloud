import { redirect } from "next/navigation";

export default function VerifyOtpRedirectPage() {
  redirect("/login");
}
