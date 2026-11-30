import Link from "next/link"
import { auth, signOut } from "@/lib/auth"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { ArrowRight, LogOut, Shield, ShoppingBag } from "lucide-react"

export async function Header() {
  const session = await auth()
  const user = session?.user
  const role = (user as any)?.role

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="bg-foreground px-4 py-2 text-center text-xs font-medium tracking-wide text-background">
        A little something good is waiting for you.{" "}
        <Link
          href="/products"
          className="ml-1 inline-flex items-center gap-1 underline underline-offset-2"
        >
          Take a look <ArrowRight className="size-3" />
        </Link>
      </div>
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 sm:gap-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-foreground"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShoppingBag className="size-[18px]" />
            </span>
            <span className="text-base sm:text-lg">
              Commerce<span className="text-primary">Store</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-3 text-sm font-medium text-muted-foreground sm:flex sm:gap-7">
            <Link
              href="/"
              className="hidden transition hover:text-foreground sm:inline"
            >
              Home
            </Link>
            <Link href="/products" className="transition hover:text-foreground">
              Shop
            </Link>
            {role === "admin" && (
              <Link
                href="/admin"
                className="hidden items-center gap-1.5 font-semibold text-primary transition hover:opacity-80 sm:flex"
              >
                <Shield className="size-3.5" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {user ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-sm font-medium"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground uppercase">
                {user.name ? user.name[0] : "U"}
              </span>
              <span className="max-w-32 truncate">
                {user.name || user.email}
              </span>
              {role === "admin" && <Badge variant="secondary">Admin</Badge>}
            </Link>
          ) : (
            <Link href="/sign-in">
              <Button
                variant="ghost"
                size="sm"
                className="h-10 px-2 text-xs sm:px-4 sm:text-sm"
              >
                Sign in
              </Button>
            </Link>
          )}

          <Link href="/cart">
            <Button
              variant="outline"
              size="sm"
              className="h-10 gap-2 rounded-full px-4"
            >
              <ShoppingBag className="size-4" />
              <span className="hidden sm:inline">Bag</span>
            </Button>
          </Link>

          {user ? (
            <form
              action={async () => {
                "use server"
                await signOut({ redirectTo: "/" })
              }}
            >
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                aria-label="Sign out"
                className="h-10 gap-1 px-2 sm:px-3"
              >
                <LogOut className="size-4" />
                <span className="sr-only sm:not-sr-only">Sign out</span>
              </Button>
            </form>
          ) : (
            <Link href="/sign-up" className="hidden sm:block">
              <Button size="sm" className="h-10 rounded-full px-5">
                Create account
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
