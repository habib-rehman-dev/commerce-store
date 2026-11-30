import Link from "next/link"
import { fetchApi } from "@/lib/api"
import type { Product, Category } from "@workspace/types"
import { ArrowUpRight } from "lucide-react"

interface Props {
  searchParams: Promise<{ categoryId?: string }>
}

export default async function ProductsPage({ searchParams }: Props) {
  const { categoryId } = await searchParams
  let products: Product[] = []
  let categories: Category[] = []

  try {
    const query = categoryId ? `?categoryId=${categoryId}` : ""
    products = await fetchApi<Product[]>(`/api/products/${query}`)
    categories = await fetchApi<Category[]>("/api/categories/")
  } catch (err) {
    console.error("Products error:", err)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="rounded-3xl bg-[#eee8df] px-6 py-9 sm:px-10 sm:py-12 dark:bg-[#272522]">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          A good place to start
        </p>
        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              The collection
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Everyday essentials and considered finds, all in one place.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {products.length} {products.length === 1 ? "find" : "finds"} to
            explore
          </p>
        </div>
      </div>

      <nav
        aria-label="Product categories"
        className="my-8 flex flex-wrap gap-2"
      >
        <Link
          href="/products"
          aria-current={!categoryId ? "page" : undefined}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
            !categoryId
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
          }`}
        >
          All finds
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/products?categoryId=${category.id}`}
            aria-current={categoryId === category.id ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              categoryId === category.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {category.name}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-20 text-center">
          <p className="font-medium">Nothing here just yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another category or check back soon.
          </p>
          {categoryId && (
            <Link
              href="/products"
              className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
            >
              Browse all products
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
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
                  <h2 className="truncate font-semibold tracking-tight">
                    {product.name}
                  </h2>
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
    </div>
  )
}
