"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { format } from "date-fns";
import { LogOut, Search, AlertCircle, AlertTriangle } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Customer } from "@/types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface SidebarProps {
  selectedCustomer: string | null;
  onSelectCustomer: (id: string) => void;
}

export function Sidebar({ selectedCustomer, onSelectCustomer }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: customers, error, isLoading } = useSWR<Customer[]>(
    `/api/customers${debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : ""}`,
    fetcher,
    {
      refreshInterval: 5000,
    }
  );

  return (
    <div className="flex w-full flex-col border-r bg-white md:w-80 h-full">
      <div className="flex items-center justify-between border-b p-4">
        <h1 className="text-xl font-bold text-indigo-600">Branch CS</h1>
        <button
          onClick={() => signOut()}
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100 transition-colors"
          title="Sign out"
        >
          <LogOut size={20} />
        </button>
      </div>

      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            className="w-full rounded-md text-gray-800 border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && !customers ? (
          <div className="space-y-4 p-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="flex justify-between">
                  <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-12 animate-pulse rounded bg-gray-200" />
                </div>
                <div className="h-3 w-full animate-pulse rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-4 text-center text-red-500">Failed to load customers</div>
        ) : customers?.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No customers found matching &quot;{searchQuery}&quot;
          </div>
        ) : (
          customers?.map((customer) => (
            <button
              key={customer.id}
              onClick={() => onSelectCustomer(customer.id)}
              className={cn(
                "flex w-full flex-col border-b p-4 text-left hover:bg-gray-50 transition-colors relative",
                selectedCustomer === customer.id &&
                "bg-indigo-50 border-l-4 border-l-indigo-600"
              )}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900 truncate max-w-[120px]">
                    {customer.name || `User ${customer.id}`}
                  </span>
                  {customer.urgencyScore > 0 && (
                    <span
                      className={cn(
                        "flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                        customer.urgencyScore === 2 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                      )}
                      title={customer.urgencyScore === 2 ? "High Urgency" : "Medium Urgency"}
                    >
                      {customer.urgencyScore === 2 ? <AlertCircle size={10} /> : <AlertTriangle size={10} />}
                      {customer.urgencyScore === 2 ? "Urgent" : "Review"}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500 shrink-0">
                  {format(new Date(customer.lastMessageAt), "HH:mm")}
                </span>
              </div>
              <p className="w-full truncate text-sm text-gray-600">
                <span className={cn(customer.messages[0]?.isFromCustomer ? "font-medium text-gray-800" : "text-gray-500")}>
                  {customer.messages[0]?.isFromCustomer ? "" : "You: "}
                  {customer.messages[0]?.body || "No messages"}
                </span>
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
