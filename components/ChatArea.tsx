"use client";

import { useState, useEffect, useRef } from "react";
import useSWR, { useSWRConfig } from "swr";
import { format } from "date-fns";
import { Send, User as UserIcon, MessageSquare, Loader2, Info, X, Zap, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Message, Customer, CannedResponse } from "@/types";
import { toast } from "sonner";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface ChatAreaProps {
  customerId: string | null;
  onBack?: () => void;
}

export function ChatArea({ customerId, onBack }: ChatAreaProps) {
  const { mutate } = useSWRConfig();
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCanned, setShowCanned] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading: isLoadingMessages, error: errorMessages } = useSWR<Message[]>(
    customerId ? `/api/messages/${customerId}` : null,
    fetcher,
    { refreshInterval: 2000 }
  );

  const { data: customers } = useSWR<Customer[]>("/api/customers", fetcher);
  const currentCustomer = customers?.find(c => c.id === customerId);

  const { data: cannedResponses } = useSWR<CannedResponse[]>("/api/canned-responses", fetcher);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent, content?: string) => {
    if (e) e.preventDefault();
    const messageBody = content || newMessage;

    if (!messageBody.trim() || !customerId) return;

    setIsSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customerId,
          body: messageBody,
        }),
      });

      if (res.ok) {
        setNewMessage("");
        setShowCanned(false);
        mutate(`/api/messages/${customerId}`);
        mutate("/api/customers");
      } else {
        toast.error("Failed to send message");
      }
    } catch (error) {
      toast.error("Error sending message");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  if (!customerId) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-gray-400 bg-gray-50 h-full">
        <div className="rounded-full bg-white p-6 shadow-sm mb-4">
          <MessageSquare size={48} className="text-indigo-200" />
        </div>
        <p className="font-medium text-gray-500">Select a conversation to start messaging</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 h-full overflow-hidden">
      <div className="flex flex-1 flex-col min-w-0">
        <div className="flex items-center justify-between border-b p-4 bg-white shrink-0">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="md:hidden p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500"
                title="Back to list"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold">
              {currentCustomer?.name?.[0] || "C"}
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{currentCustomer?.name || `User ${customerId}`}</h2>
              <p className="text-xs text-gray-500">{currentCustomer?.email || "No email provided"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className={cn("p-2 rounded-full hover:bg-gray-100 transition-colors", showProfile && "bg-indigo-50 text-indigo-600")}
              title="Toggle Profile"
            >
              <Info size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {isLoadingMessages ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : errorMessages ? (
            <div className="text-center text-red-500 py-10">Error loading messages</div>
          ) : messages?.length === 0 ? (
            <div className="text-center text-gray-400 py-10">No messages yet</div>
          ) : (
            messages?.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex flex-col max-w-[80%] md:max-w-[70%]",
                  message.isFromCustomer ? "mr-auto items-start" : "ml-auto items-end"
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl px-5 py-3 text-sm shadow-sm",
                    message.isFromCustomer
                      ? "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                      : "bg-indigo-600 text-white rounded-tr-none"
                  )}
                >
                  {message.body}
                </div>
                <span className="mt-1 text-[11px] text-gray-400 px-1">
                  {format(new Date(message.timestamp), "MMM d, HH:mm")}
                </span>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {showCanned && (
          <div className="absolute bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-20">
            <div className="bg-gray-50 px-4 py-2 border-b flex justify-between items-center">
              <span className="text-xs font-semibold text-gray-500 uppercase">Canned Responses</span>
              <button onClick={() => setShowCanned(false)} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto">
              {cannedResponses?.map((response) => (
                <button
                  key={response.id}
                  onClick={() => handleSendMessage(undefined, response.content)}
                  className="w-full text-left px-4 py-3 hover:bg-indigo-50 border-b last:border-0 transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900">{response.title}</p>
                  <p className="text-xs text-gray-500 truncate">{response.content}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white p-4 border-t">
          <form onSubmit={(e) => handleSendMessage(e)} className="flex gap-2 max-w-4xl mx-auto">
            <button
              type="button"
              onClick={() => setShowCanned(!showCanned)}
              className="rounded-full p-3 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 transition-colors"
              title="Canned Responses"
            >
              <Zap size={20} />
            </button>
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 rounded-full border text-gray-800 border-gray-200 bg-gray-50 px-6 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              className="rounded-full bg-indigo-600 p-3 text-white shadow-md hover:bg-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg active:scale-95"
            >
              {isSending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </form>
        </div>
      </div>

      {showProfile && (
        <div className="w-80 border-l bg-white h-full overflow-y-auto hidden md:block animate-in slide-in-from-right duration-200">
          <div className="p-6 border-b">
            <div className="flex justify-center mb-4">
              <div className="h-20 w-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl font-bold">
                {currentCustomer?.name?.charAt(0) || "U"}
              </div>
            </div>
            <h3 className="text-center text-lg font-bold text-gray-900">{currentCustomer?.name || "Unknown User"}</h3>
            <p className="text-center text-sm text-gray-500">{currentCustomer?.email || "No email"}</p>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Loan Details</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className={cn(
                    "text-sm font-medium px-2 py-0.5 rounded-full",
                    currentCustomer?.loanStatus === "Active" ? "bg-green-100 text-green-700" :
                      currentCustomer?.loanStatus === "Pending" ? "bg-amber-100 text-amber-700" :
                        currentCustomer?.loanStatus === "Rejected" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-700"
                  )}>
                    {currentCustomer?.loanStatus || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Amount</span>
                  <span className="text-sm font-medium text-gray-900">
                    {currentCustomer?.loanAmount ? `$${currentCustomer.loanAmount.toLocaleString()}` : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Urgency</h4>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "flex-1 h-2 rounded-full",
                  currentCustomer?.urgencyScore === 2 ? "bg-red-500" :
                    currentCustomer?.urgencyScore === 1 ? "bg-amber-500" :
                      "bg-green-500"
                )} />
                <span className="text-sm font-medium text-gray-700">
                  {currentCustomer?.urgencyScore === 2 ? "High" :
                    currentCustomer?.urgencyScore === 1 ? "Medium" : "Normal"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
