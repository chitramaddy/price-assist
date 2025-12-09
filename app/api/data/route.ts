/**
 * API route for fetching rental data from Google Sheets
 */

import { NextResponse } from 'next/server';
import {
  fetchSheetData,
  convertSheetDataToRentalData,
} from '@/lib/api/google-sheets';

export const dynamic = 'force-dynamic'; // Disable caching for now

export async function GET() {
  try {
    // Check environment variables first
    const apiKey = process.env.GOOGLE_SHEETS_API_KEY;
    const sheetId = process.env.GOOGLE_SHEETS_ID;
    const sheetUrl = process.env.GOOGLE_SHEETS_URL;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error:
            'GOOGLE_SHEETS_API_KEY is not set. Please check your .env.local file and restart the dev server.',
        },
        { status: 500 }
      );
    }

    if (!sheetId && !sheetUrl) {
      return NextResponse.json(
        {
          success: false,
          error:
            'GOOGLE_SHEETS_ID or GOOGLE_SHEETS_URL is not set. Please check your .env.local file and restart the dev server.',
        },
        { status: 500 }
      );
    }

    // Fetch data from Google Sheets
    const sheetData = await fetchSheetData();

    // Convert to RentalData format
    const rentalData = convertSheetDataToRentalData(sheetData);

    return NextResponse.json({
      success: true,
      data: rentalData,
      count: rentalData.length,
      headers: sheetData.headers,
    });
  } catch (error) {
    console.error('Error fetching rental data:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to fetch rental data';

    // Provide helpful error message
    let helpfulMessage = errorMessage;
    if (errorMessage.includes('GOOGLE_SHEETS')) {
      helpfulMessage +=
        '\n\nPlease ensure:\n1. Your .env.local file exists in the project root\n2. It contains GOOGLE_SHEETS_API_KEY and GOOGLE_SHEETS_ID\n3. You have restarted the dev server after adding the variables';
    }

    return NextResponse.json(
      {
        success: false,
        error: helpfulMessage,
      },
      { status: 500 }
    );
  }
}
