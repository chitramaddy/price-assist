"use client";

import { ReactNode } from "react";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

interface AssistantSidebarProps {
  messages: any[];
  isLoading?: boolean;
  onSendMessage: (message: string) => void;
}

export default function AssistantSidebar({
  messages,
  isLoading = false,
  onSendMessage,
}: AssistantSidebarProps) {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900">
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-gradient-to-r from-blue-600 to-blue-700">
        <h2 className="text-xl font-semibold text-white">
          Rental AI Assistant
        </h2>
        <p className="text-sm text-blue-100 mt-1">
          Ask me anything about rental properties
        </p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <MessageList messages={messages} isLoading={isLoading} />
      </div>

      {/* Input Area */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}

