export default function ModeratorCommentsLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-muted rounded-lg" />
          <div className="h-4 w-96 bg-muted rounded-md" />
        </div>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="border-b bg-muted/30 p-4 flex items-center justify-between">
          <div className="h-5 w-32 bg-muted rounded" />
          <div className="h-5 w-24 bg-muted rounded" />
          <div className="h-5 w-48 bg-muted rounded" />
          <div className="h-5 w-20 bg-muted rounded" />
          <div className="h-5 w-24 bg-muted rounded" />
          <div className="h-5 w-16 bg-muted rounded" />
        </div>
        <div className="divide-y p-2 space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 flex items-center justify-between gap-4">
              <div className="h-5 w-1/4 bg-muted rounded-md" />
              <div className="space-y-2 w-1/5">
                <div className="h-4 w-2/3 bg-muted rounded-md" />
                <div className="h-3 w-1/2 bg-muted rounded-md" />
              </div>
              <div className="space-y-1.5 flex-1 max-w-[30%]">
                <div className="h-4 w-full bg-muted rounded-md" />
                <div className="h-4 w-5/6 bg-muted rounded-md" />
              </div>
              <div className="h-6 w-20 bg-muted rounded-full" />
              <div className="h-4 w-24 bg-muted rounded-md" />
              <div className="flex gap-2 justify-end">
                <div className="h-8 w-8 bg-muted rounded-lg" />
                <div className="h-8 w-8 bg-muted rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
