/**
 * Filter functions for rental data
 */

import { RentalData, RentalFilters } from "@/types";

/**
 * Filters rental data based on neighbourhood and room_type
 */
export function filterRentalData(
  data: RentalData[],
  filters: RentalFilters
): { filteredData: RentalData[]; matchingIndices: number[] } {
  // If no filters, return all data
  if (!filters.neighbourhood && !filters.room_type) {
    return {
      filteredData: data,
      matchingIndices: data.map((_, index) => index + 2), // +2 for header row and 0-indexing
    };
  }

  const filteredData: RentalData[] = [];
  const matchingIndices: number[] = [];

  data.forEach((row, index) => {
    let matchesNeighbourhood = true;
    let matchesRoomType = true;

    // Check neighbourhood filter
    if (filters.neighbourhood && filters.neighbourhood.length > 0) {
      matchesNeighbourhood = filters.neighbourhood.some(
        (n) =>
          row.neighbourhood &&
          row.neighbourhood.toLowerCase() === n.toLowerCase()
      );
    }

    // Check room_type filter
    if (filters.room_type && filters.room_type.length > 0) {
      matchesRoomType = filters.room_type.some(
        (rt) =>
          row.room_type &&
          row.room_type.toLowerCase() === rt.toLowerCase()
      );
    }

    // Add matching rows
    if (matchesNeighbourhood && matchesRoomType) {
      filteredData.push(row);
      matchingIndices.push(index + 2); // +2 for header row and 0-indexing
    }
  });

  return { filteredData, matchingIndices };
}

/**
 * Gets unique values from a specific column
 */
export function getUniqueColumnValues(
  data: RentalData[],
  columnName: keyof RentalData
): string[] {
  const uniqueValues = new Set<string>();

  data.forEach((row) => {
    const value = row[columnName];
    if (value !== null && value !== undefined && value !== "") {
      uniqueValues.add(String(value));
    }
  });

  return Array.from(uniqueValues).sort();
}

/**
 * Formats a sample of data for display
 */
export function formatDataSample(
  data: RentalData[],
  sampleSize: number = 10
): string {
  if (data.length === 0) {
    return "No matching data found.";
  }

  const sample = data.slice(0, sampleSize);
  const headers = Object.keys(data[0] || {});

  let formatted = `Headers: ${headers.join(" | ")}\n\n`;
  formatted += `Sample (${sampleSize} of ${data.length} rows):\n`;

  sample.forEach((row) => {
    const values = headers.map((header) => {
      const value = row[header as keyof RentalData];
      return value !== null && value !== undefined ? String(value) : "-";
    });
    formatted += values.join(" | ") + "\n";
  });

  return formatted;
}

