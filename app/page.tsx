"use client";

import MainLayout from "./components/layout/MainLayout";
import DataTabs from "./components/data-table/DataTabs";
import AssistantSidebar from "./components/ai-assistant/AssistantSidebar";
import { useRentalData } from "./hooks/useRentalData";
import { useAssistant } from "./hooks/useAssistant";

export default function Home() {
  // Fetch rental data from Google Sheets
  const { data: rentalData, isLoading, error: dataError } = useRentalData();

  // Initialize assistant with rental data
  const {
    messages,
    isLoading: isAssistantLoading,
    sendMessage,
    filteredTabs,
    closeFilteredTab,
  } = useAssistant({ rentalData });

  return (
    <MainLayout
      sidebar={
        <AssistantSidebar
          messages={messages}
          isLoading={isAssistantLoading}
          onSendMessage={sendMessage}
        />
      }
    >
      {dataError ? (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-red-600 dark:text-red-400 text-lg font-semibold mb-2">
              Error loading data
            </p>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              {dataError}
            </p>
          </div>
        </div>
      ) : (
        <DataTabs
          allData={rentalData}
          isLoading={isLoading}
          filteredTabs={filteredTabs}
          onCloseTab={closeFilteredTab}
        />
      )}
    </MainLayout>
  );
}
