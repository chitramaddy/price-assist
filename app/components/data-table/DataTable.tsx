"use client";

import { RentalData } from "@/types";
import { cn } from "@/lib/utils/cn";

interface DataTableProps {
  data: RentalData[];
  isLoading?: boolean;
  highlightedRows?: number[];
}

export default function DataTable({
  data,
  isLoading = false,
  highlightedRows = [],
}: DataTableProps) {
  const columns = [
    "id",
    "neighbourhood",
    "latitude",
    "longitude",
    "room_type",
    "price",
    "days_occupied_in_2019",
    "minimum_nights",
    "number_of_reviews",
    "reviews_per_month",
    "availability_2020",
  ];

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return "-";
    if (typeof value === "number") {
      // Format numbers with appropriate decimal places
      if (Number.isInteger(value)) return value.toString();
      return value.toFixed(2);
    }
    return String(value);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-600 dark:text-zinc-400">Loading rental data...</p>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-zinc-600 dark:text-zinc-400 text-lg">
            No rental data available
          </p>
          <p className="text-zinc-500 dark:text-zinc-500 text-sm mt-2">
            Data will appear here once loaded
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto">
      <div className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Rental Data
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            {data.length} {data.length === 1 ? "property" : "properties"}
            {highlightedRows.length > 0 && (
              <span className="ml-2 text-blue-600 dark:text-blue-400">
                ({highlightedRows.length} filtered)
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-600 text-white">
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-4 py-3 text-left text-sm font-semibold uppercase tracking-wider border-b border-blue-700"
                >
                  {column.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => {
              const isHighlighted = highlightedRows.includes(index + 2); // +2 for header and 0-indexing
              return (
                <tr
                  key={index}
                  className={cn(
                    "border-b border-zinc-200 dark:border-zinc-800 transition-colors",
                    isHighlighted && "bg-blue-50 dark:bg-blue-950/20",
                    !isHighlighted && "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  )}
                >
                  <td className="px-4 py-3 text-sm text-zinc-900 dark:text-zinc-50">
                    {formatValue(row.id)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-900 dark:text-zinc-50">
                    {formatValue(row.neighbourhood)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.latitude)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.longitude)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-900 dark:text-zinc-50">
                    {formatValue(row.room_type)}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    ${formatValue(row.price)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.days_occupied_in_2019)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.minimum_nights)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.number_of_reviews)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.reviews_per_month)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {formatValue(row.availability_2020)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

