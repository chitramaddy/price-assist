"use client";

import { useState, useCallback } from "react";
import { Message, RentalData } from "@/types";

export interface FilteredTab {
  id: string;
  name: string;
  data: RentalData[];
  highlightedRows: number[];
}

interface UseAssistantProps {
  rentalData: RentalData[];
}

export function useAssistant({ rentalData }: UseAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filteredIndices, setFilteredIndices] = useState<number[]>([]);
  const [filteredTabs, setFilteredTabs] = useState<FilteredTab[]>([]);

  const sendMessage = useCallback(
    async (content: string) => {
      // Create user message
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      setError(null);

      try {
        // Prepare messages for API
        const apiMessages = [
          ...messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          {
            role: "user" as const,
            content,
          },
        ];

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: apiMessages,
            rentalData: rentalData,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to get AI response");
        }

        // Create assistant message
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: result.message || "No response received",
          timestamp: new Date(),
          toolUsed: result.toolUsed || undefined,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Create filtered tab if filtering occurred
        if (result.toolUsed === "filter_rental_data" && result.filteredData && result.filteredData.length > 0) {
          const tabName = generateFilterTabName(result.toolResult);
          const newTab: FilteredTab = {
            id: `filter-${Date.now()}`,
            name: tabName,
            data: result.filteredData,
            highlightedRows: result.matchingIndices || [],
          };
          setFilteredTabs((prev) => [...prev, newTab]);
          // Don't update filteredIndices for main table - keep it unfiltered
        } else if (result.toolUsed === "filter_rental_data") {
          // Clear highlights if filter returned no results
          setFilteredIndices([]);
        }
      } catch (err) {
        console.error("Error sending message:", err);
        const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
        setError(errorMessage);

        const errorMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `Error: ${errorMessage}`,
          error: errorMessage,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, rentalData]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setFilteredIndices([]);
    setError(null);
  }, []);

  const closeFilteredTab = useCallback((tabId: string) => {
    setFilteredTabs((prev) => prev.filter((tab) => tab.id !== tabId));
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    filteredIndices,
    filteredTabs,
    closeFilteredTab,
  };
}

/**
 * Generates a meaningful tab name from filter results
 */
function generateFilterTabName(toolResult: any): string {
  const parts: string[] = [];

  // First try to use filters directly if available
  if (toolResult?.filters) {
    const filters = toolResult.filters;
    
    if (filters.neighbourhood && filters.neighbourhood.length > 0) {
      if (filters.neighbourhood.length === 1) {
        parts.push(filters.neighbourhood[0]);
      } else if (filters.neighbourhood.length === 2) {
        parts.push(filters.neighbourhood.join(" & "));
      } else {
        parts.push(`${filters.neighbourhood.length} Areas`);
      }
    }

    if (filters.room_type && filters.room_type.length > 0) {
      if (filters.room_type.length === 1) {
        const roomType = filters.room_type[0];
        // Format room type nicely
        if (roomType.toLowerCase().includes("entire")) {
          parts.push("Entire Homes");
        } else if (roomType.toLowerCase().includes("private")) {
          parts.push("Private Rooms");
        } else if (roomType.toLowerCase().includes("shared")) {
          parts.push("Shared Rooms");
        } else {
          parts.push(roomType);
        }
      } else {
        parts.push("All Room Types");
      }
    }
  }

  // Fallback: Try to extract from sample data
  if (parts.length === 0 && toolResult?.sample_data) {
    const sampleLines = toolResult.sample_data.split("\n");
    if (sampleLines.length > 2) {
      const headers = sampleLines[0].replace("Headers: ", "").split(" | ");
      const dataLine = sampleLines[2]; // First data row

      if (dataLine) {
        const values = dataLine.split(" | ");
        const neighbourhoodIndex = headers.findIndex((h: string) =>
          h.toLowerCase().includes("neighbourhood")
        );
        const roomTypeIndex = headers.findIndex((h: string) =>
          h.toLowerCase().includes("room_type")
        );

        if (neighbourhoodIndex >= 0 && values[neighbourhoodIndex]) {
          parts.push(values[neighbourhoodIndex]);
        }
        if (roomTypeIndex >= 0 && values[roomTypeIndex]) {
          const roomType = values[roomTypeIndex];
          if (roomType.toLowerCase().includes("entire")) {
            parts.push("Entire Homes");
          } else if (roomType.toLowerCase().includes("private")) {
            parts.push("Private Rooms");
          } else if (roomType.toLowerCase().includes("shared")) {
            parts.push("Shared Rooms");
          } else {
            parts.push(roomType);
          }
        }
      }
    }
  }

  // If we still couldn't extract, use generic name
  if (parts.length === 0) {
    parts.push("Filtered Results");
  }

  // Add timestamp
  const timestamp = new Date().toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${parts.join(" - ")} ${timestamp}`;
}

