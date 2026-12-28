import Image from "next/image"

import { brand } from "@/lib/brand"
import { cn } from "@/lib/utils"

export function BrandLogo({
  variant = "horizontal",
  className,
}: {
  variant?: "horizontal" | "icon"
  className?: string
}) {
  if (variant === "icon") {
    return (
      <>
        <Image
          src="/contextiq-icon-light.svg"
          alt={brand.name}
          width={32}
          height={32}
          className={cn("size-8 dark:hidden", className)}
        />
        <Image
          src="/contextiq-icon-dark.svg"
          alt=""
          width={32}
          height={32}
          aria-hidden
          className={cn("hidden size-8 dark:block", className)}
        />
      </>
    )
  }

  return (
    <>
      <Image
        src="/contextiq-logo-horizontal-light.svg"
        alt={brand.name}
        width={340}
        height={76}
        priority
        className={cn("h-8 w-auto dark:hidden", className)}
      />
      <Image
        src="/contextiq-logo-horizontal-dark.svg"
        alt=""
        width={340}
        height={76}
        aria-hidden
        className={cn("hidden h-8 w-auto dark:block", className)}
      />
    </>
  )
}
