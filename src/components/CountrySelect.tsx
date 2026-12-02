"use client";

import { useEffect, useRef, useState } from "react";
import { COUNTRIES } from "@/data/options";

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  disableGlobalOptions?: boolean;
}

export function CountrySelect({
  value,
  onChange,
  disableGlobalOptions = false,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const availableCountries = disableGlobalOptions
    ? COUNTRIES.filter((c) => c.code !== "LATAM" && c.code !== "GLOBAL")
    : COUNTRIES;

  const selected = availableCountries.find((c) => c.name === value);

  const filtered = availableCountries.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const isGoldOption = (code: string) => code === "LATAM" || code === "GLOBAL";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setSearch("");
        }}
        className={`w-full h-[52px] rounded-xl border px-3.5 text-sm flex items-center justify-between gap-2 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 focus:outline-none transition cursor-pointer ${
          selected && isGoldOption(selected.code)
            ? "bg-amber-50 border-amber-400 text-amber-950 font-semibold hover:border-amber-500"
            : "bg-white border-neutral-300 text-neutral-950 hover:border-neutral-400"
        }`}
      >
        <span className={`truncate ${selected ? "font-medium" : "text-neutral-400"}`}>
          {selected ? selected.name : "Seleccionar país..."}
        </span>
        <svg
          className={`w-4 h-4 shrink-0 transition-transform ${
            selected && isGoldOption(selected.code) ? "text-amber-700" : "text-neutral-500"
          } ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-30 right-0 mt-1.5 w-max min-w-full max-w-[360px] bg-white border border-neutral-200 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-neutral-100">
            <input
              type="text"
              autoFocus
              placeholder="Buscar país..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="px-3.5 py-2.5 text-xs text-neutral-400">Sin resultados</p>
            ) : (
              filtered.map((country) => {
                const isSelected = selected?.name === country.name;
                const gold = isGoldOption(country.code);
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      onChange(country.name);
                      setOpen(false);
                      setSearch("");
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm whitespace-nowrap flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      gold
                        ? isSelected
                          ? "bg-amber-200/80 text-amber-950 font-bold"
                          : "bg-amber-50/90 text-amber-900 font-semibold hover:bg-amber-100"
                        : isSelected
                        ? "bg-blue-50 text-blue-900 font-semibold"
                        : "text-neutral-800 hover:bg-neutral-100"
                    }`}
                  >
                    <span>{country.name}</span>
                    {gold && (
                      <span className="text-[11px] font-semibold text-amber-800">
                        Destacado
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
