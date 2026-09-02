import React, { useState, useEffect, useCallback, useRef } from "react";
import { fetchCommunityPosts, createCommunityPost } from "../lib/api";
import { CommunityPost } from "../lib/types";
import { getStoredToken } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { io, Socket } from "socket.io-client";

const GATEWAY_BASE_URL = import.meta.env.VITE_GATEWAY_URL ?? "http://localhost:3000";

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // List of active typing user names (excluding the current user)
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isLocalTyping, setIsLocalTyping] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCommunityPosts();
      setPosts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load community discussions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();

    // Setup Socket.io client
    const token = getStoredToken();
    if (!token) return;

    const socket = io(GATEWAY_BASE_URL, {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on("message", (newPost: CommunityPost) => {
      setPosts((prev) => {
        // Avoid duplicate posts
        if (prev.some((p) => p._id === newPost._id)) return prev;
        return [newPost, ...prev];
      });
    });

    socket.on("typing", (data: { userId: string; userName: string; isTyping: boolean }) => {
      setTypingUsers((prev) => {
        if (data.isTyping) {
          if (prev.includes(data.userName)) return prev;
          return [...prev, data.userName];
        } else {
          return prev.filter((name) => name !== data.userName);
        }
      });
    });

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socket.disconnect();
    };
  }, [loadPosts]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);

    if (socketRef.current && user) {
      if (!isLocalTyping) {
        setIsLocalTyping(true);
        socketRef.current.emit("typing", { isTyping: true, userName: user.full_name });
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setIsLocalTyping(false);
        socketRef.current?.emit("typing", { isTyping: false, userName: user.full_name });
      }, 1500);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    setSubmitting(true);
    setError(null);

    // Stop typing signal immediately on submit
    if (socketRef.current && user) {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      setIsLocalTyping(false);
      socketRef.current.emit("typing", { isTyping: false, userName: user.full_name });
    }

    try {
      const newPost = await createCommunityPost(content);
      setPosts((prev) => {
        if (prev.some((p) => p._id === newPost._id)) return prev;
        return [newPost, ...prev];
      });
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post message.");
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 md:px-8">
      <header>
        <h1 className="font-display text-4xl text-white">Community Discussions</h1>
        <p className="mt-2 text-slate-400">
          Discuss assets, rebalancing strategies, and share financial wisdom with the community.
        </p>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 bg-white/5 border border-white/5 w-fit px-2 py-1 rounded-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          Portfolios are kept private and hidden to ensure complete user confidentiality.
        </div>
      </header>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200">
          {error}
        </p>
      )}

      {/* Composer */}
      <section className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Start a Discussion</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            required
            rows={4}
            value={content}
            onChange={handleContentChange}
            placeholder="Share market insights, ask questions, or start a discussion..."
            className="input-field w-full bg-white/5 border border-white/10 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            disabled={submitting}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="btn-primary px-6 py-2 shadow-glow disabled:opacity-50"
            >
              {submitting ? "Posting..." : "Post Message"}
            </button>
          </div>
        </form>
      </section>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium bg-emerald-500/5 border border-emerald-500/10 w-fit px-3 py-1.5 rounded-full animate-pulse">
          <span className="flex gap-1">
            <span className="h-1 w-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="h-1 w-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="h-1 w-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
          <span>
            {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
          </span>
        </div>
      )}

      {/* Feed */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Discussions Feed</h2>
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading discussions...</div>
        ) : posts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-700 py-12 text-center text-slate-500">
            No discussions yet. Be the first to post a message!
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <article
                key={post._id}
                className="glass-card p-5 space-y-3 border border-white/5 transition-all hover:border-white/10"
              >
                <header className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-sm font-bold text-emerald-400 border border-emerald-500/20">
                    {getInitials(post.user_name)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{post.user_name}</h3>
                    <p className="text-[10px] text-slate-500">
                      {new Date(post.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </header>
                <div className="text-sm text-slate-300 whitespace-pre-line leading-relaxed pl-13">
                  {post.content}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
