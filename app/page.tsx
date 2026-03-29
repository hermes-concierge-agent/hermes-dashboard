"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getStatus } from "@/lib/api";
import { Cpu, BookOpen, Clock, MessageSquare, Wifi } from "lucide-react";

interface Status {
  status: string;
  model: string;
  provider: string;
  session_count: number;
  skill_count: number;
  hermes_home: string;
  timestamp: string;
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
        </div>
        <div className="text-yellow-500 opacity-80">{icon}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getStatus()
      .then(setStatus)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Overview</h1>
            <p className="text-gray-400 mt-1">
              Hermes agent status and quick stats
            </p>
          </div>

          {error && (
            <div className="bg-red-950 border border-red-800 text-red-300 px-4 py-3 rounded-lg mb-6 text-sm">
              Could not connect to local API: {error}
            </div>
          )}

          {status ? (
            <>
              {/* Connection badge */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center gap-1.5 bg-green-950 border border-green-800 text-green-400 px-3 py-1.5 rounded-full text-sm">
                  <Wifi size={13} />
                  <span>Connected</span>
                </div>
                <span className="text-gray-600 text-sm">
                  {new Date(status.timestamp).toLocaleString()}
                </span>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard
                  icon={<Cpu size={22} />}
                  label="Model"
                  value={status.model.split("/").pop() || status.model}
                  sub={status.provider}
                />
                <StatCard
                  icon={<MessageSquare size={22} />}
                  label="Sessions"
                  value={status.session_count}
                  sub="all time"
                />
                <StatCard
                  icon={<BookOpen size={22} />}
                  label="Skills"
                  value={status.skill_count}
                  sub="loaded"
                />
                <StatCard
                  icon={<Clock size={22} />}
                  label="Status"
                  value="Online"
                  sub="local agent"
                />
              </div>

              {/* Details */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h2 className="text-sm font-semibold text-gray-300 mb-3">
                  Environment
                </h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Hermes Home</span>
                    <span className="text-gray-300 font-mono text-xs">
                      {status.hermes_home}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Provider</span>
                    <span className="text-gray-300">{status.provider}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Model</span>
                    <span className="text-gray-300 font-mono text-xs">
                      {status.model}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : !error ? (
            <div className="text-gray-500 text-sm">Connecting to local API...</div>
          ) : null}
        </main>
      </div>
    </AuthGuard>
  );
}
