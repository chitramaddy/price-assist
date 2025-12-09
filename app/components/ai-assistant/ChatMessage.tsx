"use client";

import { Message } from "@/types";
import { cn } from "@/lib/utils/cn";

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex items-start gap-3",
        isUser && "flex-row-reverse"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-medium",
          isUser
            ? "bg-blue-600 text-white"
            : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400"
        )}
      >
        {isUser ? "You" : "AI"}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          "flex-1 rounded-lg px-4 py-3 max-w-[80%]",
          isUser
            ? "bg-blue-600 text-white"
            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
        )}
      >
        {message.error ? (
          <div className="text-red-600 dark:text-red-400">
            <p className="font-medium">Error:</p>
            <p className="text-sm">{message.error}</p>
          </div>
        ) : (
          <>
            {/* Tool indicator */}
            {message.toolUsed && !isUser && (
              <div className="mb-2 pb-2 border-b border-zinc-300 dark:border-zinc-600">
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-blue-600 dark:text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Used: {message.toolUsed === "filter_rental_data" 
                      ? "Filter Rental Data" 
                      : message.toolUsed === "calculate_booking_price"
                      ? "Calculate Booking Price"
                      : message.toolUsed}
                  </span>
                </div>
              </div>
            )}
            <div className="whitespace-pre-wrap break-words">
              {message.content}
            </div>
          </>
        )}
        {message.timestamp && (
          <div
            className={cn(
              "text-xs mt-2",
              isUser ? "text-blue-100" : "text-zinc-500 dark:text-zinc-400"
            )}
          >
            {new Date(message.timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}

