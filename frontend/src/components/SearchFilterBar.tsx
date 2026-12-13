import { RotateCcw, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { EventSearchFilters } from "../types/api";

interface SearchFilterBarProps {
  onSearch: (filters: EventSearchFilters) => void;
  onReset: () => void;
  loading?: boolean;
}

const initialFilters: EventSearchFilters = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

const categoryChips = [
  { value: "", label: "All" },
  { value: "concert", label: "Concert" },
  { value: "conference", label: "Conference" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export default function SearchFilterBar({ onSearch, onReset, loading }: SearchFilterBarProps) {
  const [filters, setFilters] = useState<EventSearchFilters>(initialFilters);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    onReset();
  };

  const handleChipClick = (categoryValue: string) => {
    const next = { ...filters, category: categoryValue };
    setFilters(next);
    onSearch(next);
  };

  const inputClass =
    "w-full rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-2 text-sm text-[#191C1A] placeholder:text-[#707973] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[6px] border border-[#BFC9C1] bg-white p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-[#ECEFEA] pb-3">
        <span className="mr-1 text-xs font-semibold uppercase tracking-[0.04em] text-[#404943]">
          Categories
        </span>
        {categoryChips.map((chip) => {
          const active = (filters.category ?? "") === chip.value;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => handleChipClick(chip.value)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition duration-120 ease-out ${
                active
                  ? "border-[#00462D] bg-[#00462D] text-white"
                  : "border-[#BFC9C1] bg-[#F2F4F0] text-[#404943] hover:bg-[#DBE5DD] hover:text-[#191C1A]"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <label htmlFor="filter-name" className="mb-1 block text-xs font-semibold text-[#404943]">
            Event name
          </label>
          <input
            id="filter-name"
            type="text"
            placeholder="Search by event name..."
            value={filters.name ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="filter-venue" className="mb-1 block text-xs font-semibold text-[#404943]">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="Filter by venue..."
            value={filters.venue ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, venue: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="filter-category"
            className="mb-1 block text-xs font-semibold text-[#404943]"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
            className={inputClass}
          >
            <option value="">All categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="mb-1 block text-xs font-semibold text-[#404943]"
            >
              Min price (₹)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={filters.minPrice ?? ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
              className={`${inputClass} tabular-mono`}
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="mb-1 block text-xs font-semibold text-[#404943]"
            >
              Max price (₹)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="5000.00"
              value={filters.maxPrice ?? ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
              className={`${inputClass} tabular-mono`}
            />
          </div>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="filter-start-date"
            className="mb-1 block text-xs font-semibold text-[#404943]"
          >
            From date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
            className={`${inputClass} tabular-mono`}
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="filter-end-date"
            className="mb-1 block text-xs font-semibold text-[#404943]"
          >
            To date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
            className={`${inputClass} tabular-mono`}
          />
        </div>

        <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-[#00462D] px-4 py-2 text-sm font-semibold text-white transition duration-120 ease-out hover:bg-[#1F5E43] disabled:opacity-60 sm:flex-1"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-[4px] border border-[#BFC9C1] bg-white px-4 py-2 text-sm font-semibold text-[#404943] transition duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Reset filters
          </button>
        </div>
      </div>
    </form>
  );
}
