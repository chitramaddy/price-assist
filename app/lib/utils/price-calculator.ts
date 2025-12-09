/**
 * Price calculation functions for booking rentals
 */

import { RentalData, PriceCalculation } from "@/types";

/**
 * Calculates total booking price with discounts
 * 
 * Discount rules:
 * - <= 3 days: 5% discount
 * - 4-10 days: 10% discount
 * - > 10 days: 15% discount
 */
export function calculateBookingPrice(
  data: RentalData[],
  roomId: string | number,
  numberOfDays: number
): PriceCalculation {
  try {
    // Find the room by ID
    const room = data.find((row) => String(row.id) === String(roomId));

    if (!room) {
      return {
        success: false,
        error: `Room with ID ${roomId} not found`,
      };
    }

    // Get base price per night
    const pricePerNight = parseFloat(String(room.price));

    if (isNaN(pricePerNight) || pricePerNight <= 0) {
      return {
        success: false,
        error: "Invalid price data for this room",
      };
    }

    // Validate number of days
    if (numberOfDays <= 0 || !Number.isInteger(numberOfDays)) {
      return {
        success: false,
        error: "Number of days must be a positive integer",
      };
    }

    // Calculate subtotal
    const subtotal = pricePerNight * numberOfDays;

    // Determine discount rate based on duration
    let discountRate = 0;
    if (numberOfDays <= 3) {
      discountRate = 0.05; // 5%
    } else if (numberOfDays <= 10) {
      discountRate = 0.1; // 10%
    } else {
      discountRate = 0.15; // 15%
    }

    // Calculate discount and total
    const discountAmount = subtotal * discountRate;
    const totalPrice = subtotal - discountAmount;

    // Return detailed breakdown
    return {
      success: true,
      roomId: roomId,
      neighbourhood: room.neighbourhood || "N/A",
      roomType: room.room_type || "N/A",
      pricePerNight: pricePerNight,
      numberOfDays: numberOfDays,
      subtotal: subtotal,
      discountRate: discountRate,
      discountPercentage: discountRate * 100,
      discountAmount: discountAmount,
      totalPrice: totalPrice,
    };
  } catch (error) {
    console.error("Error in calculateBookingPrice:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

