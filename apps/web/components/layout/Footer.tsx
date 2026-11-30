import Link from "next/link"
import { ArrowUpRight, ShoppingBag } from "lucide-react"

export function Footer() {
  return (
    <footer className="mt-8 border-t border-border/70 bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8 lg:py-16">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShoppingBag className="size-[18px]" />
            </span>
            <span className="text-lg">
              Commerce<span className="text-primary">Store</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            A thoughtful little corner of the internet for useful things and
            everyday favourites.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>
              <Link
                href="/products"
                className="transition hover:text-foreground"
              >
                All products
              </Link>
            </li>
            <li>
              <Link href="/cart" className="transition hover:text-foreground">
                Your shopping bag
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Your account</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>
              <Link
                href="/dashboard"
                className="transition hover:text-foreground"
              >
                Account overview
              </Link>
            </li>
            <li>
              <Link
                href="/sign-in"
                className="transition hover:text-foreground"
              >
                Sign in
              </Link>
            </li>
            <li>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-1 transition hover:text-foreground"
              >
                Create an account <ArrowUpRight className="size-3.5" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} CommerceStore. Made for good finds.
          </p>
          <p>Simple shopping, thoughtfully done.</p>
        </div>
      </div>
    </footer>
  )
}
