"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { status } = useSession();
  const router = useRouter();
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <div className={`${selectedCustomer ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full`}>
        <Sidebar
          selectedCustomer={selectedCustomer}
          onSelectCustomer={setSelectedCustomer}
        />
      </div>

      <div className={cn("flex-1 bg-white", !selectedCustomer && "hidden md:flex items-center justify-center")}>
        {selectedCustomer ? (
          <ChatArea 
            customerId={selectedCustomer} 
            onBack={() => setSelectedCustomer(null)}
          />
        ) : (
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-indigo-50 p-6">
                <MessageSquare size={48} className="text-indigo-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Select a conversation</h2>
            <p className="mt-2 text-gray-500">Choose a customer from the sidebar to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
