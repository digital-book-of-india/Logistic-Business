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
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
                <div
                    key={c.title}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_4px_18px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_20px_40px_-14px_rgba(37,99,235,0.25)]"
                >
                    <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-50 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="relative flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <c.icon size={23} />
                    </span>
                    <h3 className="relative mt-5 text-base font-black tracking-tight text-[#0d1d3a]">{c.title}</h3>
                    <p className={`relative mt-2 ${BODY}`}>{c.text}</p>
                </div>
            ))}
        </div>
    );
}

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
    return (
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
                <li
                    key={s.title}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 text-center shadow-[0_4px_18px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_20px_40px_-14px_rgba(37,99,235,0.25)]"
                >
                    {i < steps.length - 1 && (
                        <span className="pointer-events-none absolute right-0 top-[38px] hidden h-px w-5 -translate-y-1/2 translate-x-full bg-gradient-to-r from-blue-200 to-transparent lg:block" />
                    )}
                    <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-base font-black text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-transform duration-300 group-hover:scale-110">
                        {i + 1}
                    </span>
                    <h3 className="relative mt-4 text-base font-black tracking-tight text-[#0d1d3a]">{s.title}</h3>
                    <p className={`relative mt-1.5 ${BODY}`}>{s.text}</p>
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
