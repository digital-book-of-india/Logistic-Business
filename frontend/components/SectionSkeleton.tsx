import { Skeleton } from "@/components/ui/skeleton";

export function SectionSkeleton() {
    return (
        <div className="w-full max-w-7xl mx-auto px-4 py-20 space-y-8">
            <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-4 w-32 rounded-full" />
                <Skeleton className="h-12 w-2/3 md:w-1/2 rounded-xl" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="glass p-6 rounded-3xl border border-white/10 space-y-4">
                        <Skeleton className="h-48 w-full rounded-2xl" />
                        <Skeleton className="h-6 w-3/4 rounded-lg" />
                        <Skeleton className="h-4 w-full rounded-lg" />
                    </div>
                ))}
            </div>
        </div>
    );
}
