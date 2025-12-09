/**
 * API route for AI chat with tool calling support
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  callAnthropicAPI,
  AnthropicMessage,
  ToolDefinition,
} from '@/lib/api/anthropic';
import {
  fetchSheetData,
  convertSheetDataToRentalData,
} from '@/lib/api/google-sheets';
import {
  filterRentalData,
  getUniqueColumnValues,
  formatDataSample,
} from '@/lib/utils/filters';
import { calculateBookingPrice } from '@/lib/utils/price-calculator';
import { RentalData } from '@/types';

export const dynamic = 'force-dynamic';

// System prompt for Claude
const SYSTEM_PROMPT = `You are a helpful assistant for a rental property booking system. You have access to rental data for New York properties.

Available tools:
1. filter_rental_data - Use when users ask about properties in specific areas or types
2. calculate_booking_price - Use when users want to book a specific room ID or calculate booking costs

Guidelines:
- For queries about "properties in [area]" or "[room type] in [area]" → use filter_rental_data
- For queries like "book room ID 123" or "price for room 456 for 5 days" → use calculate_booking_price
- Always extract specific details (room ID, number of days) from the user's query
- After using filter_rental_data, analyze the filtered results
- After using calculate_booking_price, present the pricing breakdown clearly
- Maintain conversation context and reference previous messages when relevant`;

export async function POST(request: NextRequest) {
  try {
    // Check environment variables first
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      return NextResponse.json(
        {
          success: false,
          error:
            'ANTHROPIC_API_KEY is not set. Please check your .env.local file and restart the dev server.',
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { messages, rentalData } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Get rental data if not provided
    let data: RentalData[] = rentalData || [];
    if (data.length === 0) {
      const sheetData = await fetchSheetData();
      data = convertSheetDataToRentalData(sheetData);
    }

    // Get available values for tool context
    const availableNeighborhoods = getUniqueColumnValues(data, 'neighbourhood');
    const availableRoomTypes = getUniqueColumnValues(data, 'room_type');

    // Build tool definitions
    const tools: ToolDefinition[] = [
      {
        name: 'filter_rental_data',
        description:
          'Filters rental data based on neighbourhood and room type. Use this when the user asks about properties in specific areas or of specific types. After filtering, data will be analyzed.',
        input_schema: {
          type: 'object',
          properties: {
            neighbourhood: {
              type: 'array',
              items: { type: 'string' },
              description: `Neighbourhood names to filter by. Available: ${availableNeighborhoods.join(
                ', '
              )}`,
            },
            room_type: {
              type: 'array',
              items: { type: 'string' },
              description: `Room types to filter by. Available: ${availableRoomTypes.join(
                ', '
              )}`,
            },
          },
          required: [],
        },
      },
      {
        name: 'calculate_booking_price',
        description:
          'Calculates the total booking price for a rental property with applicable discounts. Use this when user wants to book a room or asks about booking prices. Discount rules: <=3 days: 5% off, 4-10 days: 10% off, >10 days: 15% off.',
        input_schema: {
          type: 'object',
          properties: {
            room_id: {
              type: 'string',
              description: 'The ID of the rental property to book',
            },
            number_of_days: {
              type: 'integer',
              description: 'Number of days for the booking',
            },
          },
          required: ['room_id', 'number_of_days'],
        },
      },
    ];

    // Convert messages to Anthropic format
    const anthropicMessages: AnthropicMessage[] = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Make initial API call
    const response = await callAnthropicAPI(
      anthropicMessages,
      tools,
      SYSTEM_PROMPT
    );

    // Check if Claude wants to use a tool
    if (response.stop_reason === 'tool_use' && response.content) {
      const toolUseBlock = response.content.find(
        (block: any) => block.type === 'tool_use'
      ) as any;

      if (toolUseBlock && toolUseBlock.type === 'tool_use') {
        // Execute the tool
        let toolResult: any;
        let filteredData: RentalData[] = [];
        let matchingIndices: number[] = [];

        if (toolUseBlock.name === 'filter_rental_data') {
          const filters = {
            neighbourhood: toolUseBlock.input.neighbourhood || null,
            room_type: toolUseBlock.input.room_type || null,
          };

          const result = filterRentalData(data, filters);
          filteredData = result.filteredData;
          matchingIndices = result.matchingIndices;

          toolResult = {
            filtered_count: filteredData.length,
            sample_data: formatDataSample(filteredData, 10),
            filters: filters, // Include filters for tab name generation
          };
        } else if (toolUseBlock.name === 'calculate_booking_price') {
          const roomId = toolUseBlock.input.room_id;
          const numberOfDays = parseInt(toolUseBlock.input.number_of_days, 10);

          toolResult = calculateBookingPrice(data, roomId, numberOfDays);
        }

        // Continue conversation with tool result
        const messagesWithToolResult = [
          ...anthropicMessages,
          {
            role: 'assistant' as const,
            content: response.content,
          },
          {
            role: 'user' as const,
            content: [
              {
                type: 'tool_result',
                tool_use_id: toolUseBlock.id,
                content: JSON.stringify(toolResult),
              },
            ],
          },
        ];

        // Get final response
        const finalResponse = await callAnthropicAPI(
          messagesWithToolResult,
          tools,
          SYSTEM_PROMPT
        );

        // Extract text response
        let textResponse = '';
        finalResponse.content.forEach((block: any) => {
          if (block.type === 'text') {
            textResponse += block.text;
          }
        });

        // Add sheet info if filtering occurred
        if (
          toolUseBlock.name === 'filter_rental_data' &&
          filteredData.length > 0
        ) {
          textResponse += `\n\n📊 Found ${filteredData.length} matching property/properties.`;
        }

        // Format tool name for display
        const toolDisplayName =
          toolUseBlock.name === 'filter_rental_data'
            ? 'Filter Rental Data'
            : toolUseBlock.name === 'calculate_booking_price'
            ? 'Calculate Booking Price'
            : toolUseBlock.name;

        return NextResponse.json({
          success: true,
          message: textResponse,
          toolUsed: toolUseBlock.name,
          toolDisplayName: toolDisplayName,
          toolResult: toolResult,
          filteredData: filteredData.length > 0 ? filteredData : undefined,
          matchingIndices:
            matchingIndices.length > 0 ? matchingIndices : undefined,
        });
      }
    }

    // No tool use - extract and return direct response
    let textResponse = '';
    response.content.forEach((block: any) => {
      if (block.type === 'text') {
        textResponse += block.text;
      }
    });

    return NextResponse.json({
      success: true,
      message: textResponse,
    });
  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to process chat request',
      },
      { status: 500 }
    );
  }
}
