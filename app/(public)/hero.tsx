import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { brand } from "@/lib/brand"
import { cn } from "@/lib/utils"

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-14 text-center sm:py-20 md:py-28">
      <p className="text-sm font-medium text-primary">{brand.name}</p>
      <h1 className="mt-3 max-w-3xl text-balance font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
        {brand.tagline}
      </h1>
      <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
        Upload PDFs, ask questions about their content, and get AI answers
        grounded in your documents.
      </p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:w-auto sm:flex-row">
        <Link
          href="/sign-up"
          className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
        >
          Start asking
        </Link>
        <Link
          href="/sign-up"
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "w-full sm:w-auto"
          )}
        >
          Upload a PDF
        </Link>
      </div>
    </section>
  )
}
