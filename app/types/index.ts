/**
 * TypeScript type definitions for the Rental AI Assistant application
 */

/**
 * Rental property data structure matching Google Sheets columns
 */
export interface RentalData {
  id: string | number;
  neighbourhood: string;
  latitude: number;
  longitude: number;
  room_type: string;
  price: number;
  days_occupied_in_2019: number;
  minimum_nights: number;
  number_of_reviews: number;
  reviews_per_month: number;
  availability_2020: number;
}

/**
 * Chat message structure for AI Assistant
 */
export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
  isLoading?: boolean;
  error?: string;
  toolUsed?: string; // Name of the tool that was used (e.g., "filter_rental_data", "calculate_booking_price")
}

/**
 * Filter criteria for rental data
 */
export interface RentalFilters {
  neighbourhood?: string[];
  room_type?: string[];
}

/**
 * Price calculation result
 */
export interface PriceCalculation {
  success: boolean;
  roomId?: string | number;
  neighbourhood?: string;
  roomType?: string;
  pricePerNight?: number;
  numberOfDays?: number;
  subtotal?: number;
  discountRate?: number;
  discountPercentage?: number;
  discountAmount?: number;
  totalPrice?: number;
  error?: string;
}

/**
 * Filter result with metadata
 */
export interface FilterResult {
  headers: string[];
  data: RentalData[];
  matchingRowIndices: number[];
  filteredCount: number;
}

