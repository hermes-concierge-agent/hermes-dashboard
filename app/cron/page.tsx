"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getCronJobs, pauseCronJob, resumeCronJob } from "@/lib/api";
import { Pause, Play, RefreshCw, Clock } from "lucide-react";

interface CronJob {
  id: string;
  name: string;
  schedule: string;
  status: string;
  last_run: string | null;
  next_run: string | null;
  prompt: string;
}

export default function CronPage() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await getCronJobs();
      setJobs(data.jobs);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleJob(job: CronJob) {
    setActionId(job.id);
    try {
      if (job.status === "active") {
        await pauseCronJob(job.id);
      } else {
        await resumeCronJob(job.id);
      }
      await load();
    } finally {
      setActionId(null);
    }
  }

  const statusColor: Record<string, string> = {
    active: "text-green-400 bg-green-950 border-green-800",
    paused: "text-yellow-400 bg-yellow-950 border-yellow-800",
    completed: "text-gray-400 bg-gray-800 border-gray-700",
    failed: "text-red-400 bg-red-950 border-red-800",
  };

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Cron Jobs</h1>
              <p className="text-gray-400 mt-1">
                Scheduled tasks ({jobs.length})
              </p>
            </div>
            <button
              onClick={load}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="text-gray-500 text-sm">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
              <Clock size={32} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500">No scheduled jobs</p>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
              {jobs.map((job) => (
                <div key={job.id} className="px-5 py-4 flex items-start gap-4">
                  <Clock size={16} className="text-yellow-500 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white font-medium">
                        {job.name || job.id}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${
                          statusColor[job.status] || statusColor.paused
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs mt-1 font-mono">
                      {job.schedule}
                    </p>
                    {job.prompt && (
                      <p className="text-gray-500 text-xs mt-1 line-clamp-2">
                        {job.prompt}
                      </p>
                    )}
                    <div className="flex gap-4 mt-2 text-xs text-gray-600">
                      {job.last_run && (
                        <span>Last: {new Date(job.last_run).toLocaleString()}</span>
                      )}
                      {job.next_run && (
                        <span>Next: {new Date(job.next_run).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleJob(job)}
                    disabled={actionId === job.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border disabled:opacity-50 border-gray-700 text-gray-300 hover:bg-gray-800"
                  >
                    {job.status === "active" ? (
                      <>
                        <Pause size={12} />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play size={12} />
                        Resume
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
