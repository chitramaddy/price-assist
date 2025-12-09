"use client";

import { useState } from "react";
import { RentalData } from "@/types";
import DataTable from "./DataTable";
import { cn } from "@/lib/utils/cn";
import { X } from "lucide-react";

interface FilteredTab {
  id: string;
  name: string;
  data: RentalData[];
  highlightedRows: number[];
}

interface DataTabsProps {
  allData: RentalData[];
  isLoading?: boolean;
  filteredTabs: FilteredTab[];
  onCloseTab: (tabId: string) => void;
}

export default function DataTabs({
  allData,
  isLoading = false,
  filteredTabs,
  onCloseTab,
}: DataTabsProps) {
  const [activeTab, setActiveTab] = useState<string>("all");

  const allTabs = [
    { id: "all", name: "All Data", data: allData, highlightedRows: [] },
    ...filteredTabs,
  ];

  const currentTab = allTabs.find((tab) => tab.id === activeTab) || allTabs[0];

  return (
    <div className="w-full h-full flex flex-col">
      {/* Tab Navigation */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="flex items-center gap-1 overflow-x-auto px-4">
          {allTabs.map((tab) => (
            <div
              key={tab.id}
              className={cn(
                "flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer",
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 font-medium"
                  : "border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
              )}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.name}</span>
              {tab.id !== "all" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                    if (activeTab === tab.id) {
                      setActiveTab("all");
                    }
                  }}
                  className="ml-1 p-0.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                  aria-label="Close tab"
                  type="button"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        <DataTable
          data={currentTab.data}
          isLoading={isLoading}
          highlightedRows={currentTab.highlightedRows}
        />
      </div>
    </div>
  );
}

