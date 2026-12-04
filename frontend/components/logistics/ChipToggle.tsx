"use client";

// Small reusable "pill" multi-select control, matching the chip-toggle pattern
// already used across the Pincode Partner registration forms (selected = solid blue).
export default function ChipToggle({
    options,
    selected,
    onToggle,
    size = "md",
}: {
    options: string[];
    selected: string[];
    onToggle: (value: string) => void;
    size?: "sm" | "md";
}) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((opt) => {
                const isSelected = selected.includes(opt);
                return (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => onToggle(opt)}
                        className={`${size === "sm" ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"} rounded-xl font-bold transition-all border-2 ${isSelected
                                ? "bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-600/30"
                                : "bg-slate-100 border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                            }`}
                    >
                        {opt}
                    </button>
                );
            })}
        </div>
    );
}
