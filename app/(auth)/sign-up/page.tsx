import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth-redirect";

import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Sign up",
};

export const instant = false;

export default async function SignUpPage() {
  const session = await getAuthSession();

  if (session) {
    redirect("/dashboard");
  }

  return <SignUpForm />;
}
