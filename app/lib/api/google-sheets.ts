/**
 * Google Sheets API client for fetching rental data
 */

function getGoogleSheetsApiKey(): string {
  const key = process.env.GOOGLE_SHEETS_API_KEY;
  if (!key) {
    throw new Error("GOOGLE_SHEETS_API_KEY is not set in environment variables");
  }
  return key;
}

/**
 * Extracts sheet ID from a Google Sheets URL or returns the ID if already provided
 */
function extractSheetId(input: string): string {
  // If it's already just an ID (no slashes or special chars), return it
  if (!input.includes("/") && !input.includes("http")) {
    return input;
  }

  // Extract ID from URL pattern: /d/{SHEET_ID}/edit
  const match = input.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }

  // If no match, return the input as-is (might be invalid, but let it fail later)
  return input;
}

function getGoogleSheetsId(): string {
  // Try GOOGLE_SHEETS_ID first
  let id = process.env.GOOGLE_SHEETS_ID;
  
  // If not found, try GOOGLE_SHEETS_URL
  if (!id) {
    const url = process.env.GOOGLE_SHEETS_URL;
    if (url) {
      id = extractSheetId(url);
    }
  }

  if (!id) {
    throw new Error(
      "GOOGLE_SHEETS_ID or GOOGLE_SHEETS_URL is not set in environment variables"
    );
  }

  return id;
}

export interface SheetData {
  headers: string[];
  data: any[][];
}

/**
 * Gets the first sheet name from the spreadsheet
 */
async function getFirstSheetName(): Promise<string> {
  try {
    const apiKey = getGoogleSheetsApiKey();
    const sheetId = getGoogleSheetsId();
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?key=${apiKey}&fields=sheets.properties.title`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      // If we can't get sheet name, default to "Sheet1"
      return "Sheet1";
    }
    
    const data = await response.json();
    if (data.sheets && data.sheets.length > 0 && data.sheets[0].properties) {
      return data.sheets[0].properties.title;
    }
    
    return "Sheet1";
  } catch (error) {
    console.error("Error getting sheet name, defaulting to Sheet1:", error);
    return "Sheet1";
  }
}

/**
 * Fetches data from Google Sheets
 * @param range - The range to fetch (e.g., "Sheet1!A:Z" or "A:Z" for first sheet)
 * @returns Promise with headers and data rows
 */
export async function fetchSheetData(range?: string): Promise<SheetData> {
  try {
    const apiKey = getGoogleSheetsApiKey();
    const sheetId = getGoogleSheetsId();
    
    let rangeToUse: string;
    
    if (range) {
      // If range is provided, use it as-is
      rangeToUse = range;
    } else {
      // Get the actual sheet name and use A:Z range
      const sheetName = await getFirstSheetName();
      rangeToUse = `${sheetName}!A:Z`;
    }
    
    // URL encode the range in case it contains special characters
    const encodedRange = encodeURIComponent(rangeToUse);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodedRange}?key=${apiKey}`;
    
    const response = await fetch(url, {
      next: { revalidate: 60 }, // Cache for 60 seconds
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Google Sheets API error: ${response.status} ${response.statusText}. ${errorData.error?.message || ""}`
      );
    }

    const data = await response.json();
    
    if (!data.values || data.values.length === 0) {
      return { headers: [], data: [] };
    }

    // First row is headers
    const headers = data.values[0];
    // Rest are data rows
    const dataRows = data.values.slice(1);

    return {
      headers,
      data: dataRows,
    };
  } catch (error) {
    console.error("Error fetching Google Sheets data:", error);
    throw error;
  }
}

/**
 * Converts raw sheet data to RentalData format
 */
export function convertSheetDataToRentalData(sheetData: SheetData): any[] {
  const { headers, data } = sheetData;
  
  if (headers.length === 0 || data.length === 0) {
    return [];
  }

  // Normalize header names to match RentalData interface
  const normalizeHeader = (header: string): string => {
    return header.toLowerCase().trim().replace(/\s+/g, "_");
  };

  // Create column map with normalized keys
  const columnMap: { [key: string]: number } = {};
  headers.forEach((header, index) => {
    const normalized = normalizeHeader(header);
    columnMap[normalized] = index;
  });

  // Map data rows to objects
  return data.map((row) => {
    const rentalData: any = {};
    
    // Helper to get value and convert type
    const getValue = (key: string): any => {
      const index = columnMap[key];
      if (index === undefined) return null;
      
      let value = row[index];
      if (value === undefined || value === null || value === "") {
        return null;
      }

      // Convert to string first
      value = String(value).trim();
      if (value === "") return null;

      // Convert numeric values
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && isFinite(numValue)) {
        // Check if it should be an integer
        if (
          key.includes("id") ||
          key.includes("nights") ||
          key.includes("reviews") ||
          key.includes("occupied") ||
          key.includes("availability")
        ) {
          return parseInt(value, 10);
        } else {
          return numValue;
        }
      }

      return value;
    };

    // Map all known fields
    rentalData.id = getValue("id") || getValue("f1");
    rentalData.neighbourhood = getValue("neighbourhood") || "";
    rentalData.latitude = getValue("latitude") || 0;
    rentalData.longitude = getValue("longitude") || 0;
    rentalData.room_type = getValue("room_type") || "";
    rentalData.price = getValue("price") || 0;
    rentalData.days_occupied_in_2019 = getValue("days_occupied_in_2019") || 0;
    rentalData.minimum_nights = getValue("minimum_nights") || 0;
    rentalData.number_of_reviews = getValue("number_of_reviews") || 0;
    rentalData.reviews_per_month = getValue("reviews_per_month") || 0;
    rentalData.availability_2020 = getValue("availability_2020") || 0;

    return rentalData;
  });
}

