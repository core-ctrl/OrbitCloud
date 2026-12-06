import { redirect } from "next/navigation";

export default function ActivateAccountRedirectPage() {
  redirect("/login");
}
