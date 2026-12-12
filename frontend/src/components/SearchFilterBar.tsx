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

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="mb-1 block text-xs font-medium text-slate-600">
            Event Name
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

        <div>
          <label htmlFor="filter-venue" className="mb-1 block text-xs font-medium text-slate-600">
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

        <div>
          <label htmlFor="filter-category" className="mb-1 block text-xs font-medium text-slate-600">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
            className={inputClass}
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="mb-1 block text-xs font-medium text-slate-600">
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={filters.minPrice ?? ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="mb-1 block text-xs font-medium text-slate-600">
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="500"
              value={filters.maxPrice ?? ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-start-date" className="mb-1 block text-xs font-medium text-slate-600">
            From Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-end-date" className="mb-1 block text-xs font-medium text-slate-600">
            To Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate ?? ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>
    </form>
  );
}
