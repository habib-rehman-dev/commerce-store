import Link from "next/link"
import { fetchApi } from "@/lib/api"
import type { Product, Category } from "@workspace/types"
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  let products: Product[] = []
  let categories: Category[] = []

  try {
    products = await fetchApi<Product[]>("/api/products/?limit=8")
    categories = await fetchApi<Category[]>("/api/categories/")
  } catch (error) {
    console.error("Failed to load initial storefront data:", error)
  }

  const featuredProduct = products[0]
  const heroImage =
    featuredProduct?.images?.[0] ||
    featuredProduct?.variants?.[0]?.images?.[0] ||
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1200&auto=format&fit=crop&q=85"

  return (
    <div className="pb-20">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <div className="grid overflow-hidden rounded-[2rem] bg-[#eee8df] md:min-h-[490px] md:grid-cols-[1.05fr_0.95fr] dark:bg-[#272522]">
          <div className="flex flex-col items-start justify-center px-7 py-12 sm:px-12 md:py-16 lg:px-16">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-white/70 px-3.5 py-2 text-xs font-semibold tracking-wide text-foreground/75 dark:bg-white/5">
              <Sparkles className="size-3.5 text-primary" />
              GOOD FINDS, MADE SIMPLE
            </div>
            <h1 className="max-w-xl text-4xl leading-[1.08] font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Find your next{" "}
              <span className="text-primary">everyday favourite.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground sm:text-lg">
              Thoughtful picks, useful details, and a smoother way to shop the
              things you love.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:brightness-95"
              >
                Explore the collection
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex h-12 items-center rounded-full px-5 text-sm font-semibold text-foreground/75 transition hover:text-foreground"
              >
                See what&apos;s new
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
              <BadgeCheck className="size-4 text-primary" />A considered
              collection for everyday life
            </div>
          </div>

          <div className="relative min-h-[300px] overflow-hidden md:min-h-full">
            <img
              src={heroImage}
              alt={
                featuredProduct?.name || "A curated selection from the store"
              }
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/5" />
            <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4 sm:right-8 sm:bottom-8 sm:left-8">
              <div className="text-white">
                <p className="text-xs font-semibold tracking-[0.18em] text-white/75 uppercase">
                  A little inspiration
                </p>
                <p className="mt-1 text-xl font-medium tracking-tight sm:text-2xl">
                  {featuredProduct?.name || "Good things are waiting"}
                </p>
              </div>
              <Link
                href={
                  featuredProduct
                    ? `/products/${featuredProduct.slug}`
                    : "/products"
                }
                aria-label={`Discover ${featuredProduct?.name || "our collection"}`}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition hover:scale-105"
              >
                <ArrowUpRight className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          {
            icon: PackageCheck,
            title: "Carefully selected",
            text: "Quality picks worth bringing home.",
          },
          {
            icon: ShieldCheck,
            title: "Shop with confidence",
            text: "A secure, straightforward checkout.",
          },
          {
            icon: Headphones,
            title: "Here to help",
            text: "Support when you need a hand.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-5 py-4"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                Find your thing
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Shop by category
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden items-center gap-1 text-sm font-semibold text-foreground/70 transition hover:text-primary sm:inline-flex"
            >
              Browse all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/products?categoryId=${category.id}`}
                className="group flex min-h-36 flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <span
                  className={`flex size-10 items-center justify-center rounded-xl text-sm font-bold ${index % 2 === 0 ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"}`}
                >
                  0{index + 1}
                </span>
                <div className="mt-6 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="font-semibold tracking-tight">
                      {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                      {category.description || "Explore the collection"}
                    </p>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition group-hover:text-primary" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Picked for you
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Featured finds
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A few good things to get you started.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-foreground/70 transition hover:text-primary"
          >
            All products <ArrowRight className="size-4" />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
            <p className="font-medium">The shelves are getting ready.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check back soon for our latest finds.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((product) => {
              const variant = product.variants?.[0]
              const price = variant?.price ?? 0
              const discountPrice = variant?.discount_price
              const imageUrl =
                product.images?.[0] ||
                variant?.images?.[0] ||
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=85"

              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group overflow-hidden rounded-2xl border border-border/70 bg-card transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/4.5] overflow-hidden bg-muted">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    {discountPrice != null && (
                      <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
                        Special price
                      </span>
                    )}
                    <span className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-white text-neutral-900 opacity-0 shadow-md transition group-hover:opacity-100">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="truncate font-semibold tracking-tight">
                      {product.name}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                      {product.description}
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                      <span className="font-semibold">
                        ${(discountPrice ?? price).toFixed(2)}
                      </span>
                      {discountPrice != null && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
