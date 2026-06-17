export default function BlogLoading() {
  return (
    <div className="container max-w-5xl py-12 px-4 shadow-sm">
      <div className="space-y-4 mb-16 text-center md:text-left">
        <div className="h-12 md:h-16 w-3/4 bg-muted animate-pulse rounded-2xl" />
        <div className="h-6 w-1/2 bg-muted animate-pulse rounded-xl" />
      </div>

      <div className="grid grid-cols-1 gap-16">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-7 space-y-4 order-2 md:order-1">
              <div className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-muted animate-pulse" />
                <div className="h-4 w-24 bg-muted animate-pulse rounded-md" />
                <div className="h-4 w-4 bg-muted animate-pulse rounded-full" />
                <div className="h-4 w-20 bg-muted animate-pulse rounded-md" />
              </div>
              
              <div className="space-y-2">
                <div className="h-8 w-full bg-muted animate-pulse rounded-xl" />
                <div className="h-8 w-2/3 bg-muted animate-pulse rounded-xl" />
              </div>
              
              <div className="space-y-1.5">
                <div className="h-4 w-full bg-muted animate-pulse rounded-md" />
                <div className="h-4 w-full bg-muted animate-pulse rounded-md" />
                <div className="h-4 w-4/5 bg-muted animate-pulse rounded-md" />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <div className="h-6 w-16 bg-muted animate-pulse rounded-full" />
                <div className="h-6 w-16 bg-muted animate-pulse rounded-full" />
                <div className="h-4 w-12 bg-muted animate-pulse rounded-md" />
              </div>
            </div>

            <div className="md:col-span-5 order-1 md:order-2">
              <div className="aspect-[16/10] w-full rounded-2xl bg-muted animate-pulse border" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
