import { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am WealthPilot AI. Ask me anything about your current assets, buy/sell/hold patterns, or ask for a live market update on any asset.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Send the conversation history
      const history = [...messages, userMessage].map((m) => ({
        role: m.role === "assistant" ? ("model" as const) : ("user" as const),
        content: m.content,
      }));

      const response = await sendChatMessage(history);
      setMessages((prev) => [...prev, { role: "assistant", content: response.reply }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please ensure the backend is running and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Basic Markdown-like formatter (bold, bullet points, code, and newlines)
  const formatMessageContent = (text: string) => {
    return text.split("\n").map((line, i) => {
      let formatted = line;

      // Handle bullet points
      const isBullet = formatted.startsWith("- ") || formatted.startsWith("* ");
      if (isBullet) {
        formatted = formatted.substring(2);
      }

      // Handle Bold **text**
      formatted = formatted.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

      // Handle Inline Code `code`
      formatted = formatted.replace(/`(.*?)`/g, "<code class='bg-white/10 px-1 py-0.5 rounded text-amber-300 font-mono text-xs'>$1</code>");

      if (isBullet) {
        return (
          <li key={i} className="ml-4 list-disc text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatted }} />
        );
      }

      return (
        <p key={i} className="min-h-[1rem] leading-relaxed text-slate-300" dangerouslySetInnerHTML={{ __html: formatted }} />
      );
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {/* Chat window */}
      {isOpen && (
        <div className="glass-card mb-4 flex h-[500px] w-[360px] flex-col overflow-hidden shadow-2xl border border-white/10 sm:w-[400px] animate-fade-up">
          {/* Header */}
          <header className="flex items-center justify-between bg-gradient-to-r from-emerald-500/20 to-teal-500/20 px-4 py-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-bold text-white shadow-glow">
                AI
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">WealthPilot Assistant</h3>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Close chat"
            >
              ✕
            </button>
          </header>

          {/* Messages body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-950/20">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    msg.role === "user"
                      ? "bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-br-none"
                      : "bg-white/5 text-slate-200 border border-white/5 rounded-bl-none"
                  }`}
                >
                  <div className="space-y-1">{formatMessageContent(msg.content)}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-bl-none bg-white/5 border border-white/5 px-4 py-3 text-sm text-slate-400 flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </span>
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form input */}
          <form onSubmit={handleSend} className="p-3 border-t border-white/5 bg-surface-950/40 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your assets or stock prices..."
              className="input-field py-2 flex-1 text-sm bg-white/5 border border-white/10 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-primary px-4 py-2 text-sm shadow-glow disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-2xl text-white shadow-glow transition-transform hover:scale-105 active:scale-95"
        aria-label="Toggle chatbot"
      >
        {isOpen ? "✕" : "💬"}
      </button>
    </div>
  );
}
