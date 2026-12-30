import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth-redirect";

import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export const instant = false;

export default async function SignInPage() {
  const session = await getAuthSession();

  if (session) {
    redirect("/dashboard");
  }

  return <SignInForm />;
}
