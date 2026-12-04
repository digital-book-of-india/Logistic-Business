import { ChevronDown, type LucideIcon } from "lucide-react";

// Shared page blocks so About, Why Logistics, ERP and feature pages look like one theme
export const LEAD = "text-sm font-semibold leading-relaxed text-[#33456b] sm:text-base";
export const BODY = "text-sm font-medium leading-relaxed text-[#33456b]";

export function SectionTitle({ eyebrow, title, accent, text }: { eyebrow: string; title: string; accent: string; text?: string }) {
    return (
        <div className="text-center">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#2563eb]">{eyebrow}</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-4xl">
                {title} <span className="text-[#2563eb]">{accent}</span>
            </h2>
            {text && <p className={`mx-auto mt-3 max-w-2xl ${LEAD}`}>{text}</p>}
        </div>
    );
}

export function Section({ children, white }: { children: React.ReactNode; white?: boolean }) {
    return (
        <section className={`py-12 sm:py-14 ${white ? "bg-white" : "bg-[#f3f7fb]"}`}>
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">{children}</div>
        </section>
    );
}

export function IconCards({ cards }: { cards: { icon: LucideIcon; title: string; text: string }[] }) {
    return (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
                <div key={c.title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md transition group-hover:scale-110">
                        <c.icon size={22} />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-[#0d1d3a]">{c.title}</h3>
                    <p className={`mt-1.5 ${BODY}`}>{c.text}</p>
                </div>
            ))}
        </div>
    );
}

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
    return (
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
                <li key={s.title} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-base font-black text-white">{i + 1}</span>
                    <h3 className="mt-3 text-base font-extrabold text-[#0d1d3a]">{s.title}</h3>
                    <p className={`mt-1 ${BODY}`}>{s.text}</p>
                </li>
            ))}
        </ol>
    );
}

export function Faqs({ faqs }: { faqs: { q: string; a: string }[] }) {
    return (
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {faqs.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white px-5 py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-[#0d1d3a] sm:text-base">
                        {f.q}
                        <ChevronDown size={18} className="shrink-0 text-[#2563eb] transition group-open:rotate-180" />
                    </summary>
                    <p className={`mt-2 ${BODY}`}>{f.a}</p>
                </details>
            ))}
        </div>
    );
}
