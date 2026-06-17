export default function BlogPostLoading() {
  return (
    <article className="container max-w-3xl py-12 px-4 shadow-sm space-y-8 animate-pulse">
      {/* Header */}
      <header className="space-y-6">
        <div className="flex gap-2">
          <div className="h-5 w-16 bg-muted rounded-full" />
          <div className="h-5 w-20 bg-muted rounded-full" />
        </div>
        
        <div className="space-y-3">
          <div className="h-12 w-full bg-muted rounded-2xl" />
          <div className="h-12 w-4/5 bg-muted rounded-2xl" />
        </div>

        <div className="space-y-2 pt-2">
          <div className="h-5 w-full bg-muted rounded-md" />
          <div className="h-5 w-2/3 bg-muted rounded-md" />
        </div>

        <div className="flex items-center justify-between border-y py-6 mt-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-muted" />
            <div className="flex flex-col gap-2">
              <div className="h-5 w-32 bg-muted rounded-md" />
              <div className="h-4 w-40 bg-muted rounded-md" />
            </div>
          </div>
          <div className="h-8 w-24 bg-muted rounded-lg" />
        </div>
      </header>

      {/* Cover Image */}
      <div className="aspect-[16/9] w-full rounded-3xl bg-muted border shadow-sm" />

      {/* Content Skeleton */}
      <div className="space-y-6 pt-4">
        <div className="space-y-2">
          <div className="h-5 w-full bg-muted rounded-md" />
          <div className="h-5 w-full bg-muted rounded-md" />
          <div className="h-5 w-4/5 bg-muted rounded-md" />
        </div>

        <div className="space-y-2">
          <div className="h-5 w-full bg-muted rounded-md" />
          <div className="h-5 w-11/12 bg-muted rounded-md" />
          <div className="h-5 w-5/6 bg-muted rounded-md" />
          <div className="h-5 w-full bg-muted rounded-md" />
        </div>

        <div className="h-8 w-1/3 bg-muted rounded-xl pt-4" />

        <div className="space-y-2">
          <div className="h-5 w-full bg-muted rounded-md" />
          <div className="h-5 w-full bg-muted rounded-md" />
          <div className="h-5 w-3/4 bg-muted rounded-md" />
        </div>
      </div>

      <div className="h-px bg-muted my-16" />

      {/* Author Bio Card Skeleton */}
      <section className="bg-muted/30 p-8 rounded-3xl flex flex-col md:flex-row gap-8 items-center md:items-start">
        <div className="h-24 w-24 rounded-full bg-muted shrink-0" />
        <div className="space-y-3 w-full">
          <div className="h-6 w-48 bg-muted rounded-md" />
          <div className="h-4 w-full bg-muted rounded-md" />
          <div className="h-4 w-5/6 bg-muted rounded-md" />
        </div>
      </section>
    </article>
  );
}
