"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getSessions } from "@/lib/api";
import { MessageSquare } from "lucide-react";

interface Session {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSessions()
      .then((data) => setSessions(data.sessions))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">Sessions</h1>
            <p className="text-gray-400 mt-1">Recent conversation history</p>
          </div>

          {loading ? (
            <div className="text-gray-500 text-sm">Loading sessions...</div>
          ) : sessions.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
              <MessageSquare size={32} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500">No sessions found</p>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
              {sessions.map((session) => (
                <div key={session.id} className="px-5 py-3 flex items-center gap-3">
                  <MessageSquare size={15} className="text-yellow-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">
                      {session.title || session.id}
                    </p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {new Date(session.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
