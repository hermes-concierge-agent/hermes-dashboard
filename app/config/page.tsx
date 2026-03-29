"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getConfig, updateConfig } from "@/lib/api";
import { Save, RefreshCw, AlertTriangle } from "lucide-react";

export default function ConfigPage() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await getConfig();
      setContent(data.config);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load config");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      await updateConfig(content);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Config</h1>
              <p className="text-gray-400 mt-1">Edit ~/.hermes/config.yaml</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={load}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition"
              >
                <RefreshCw size={14} />
                Refresh
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-lg text-sm transition disabled:opacity-50"
              >
                <Save size={14} />
                {saved ? "Saved!" : saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 bg-yellow-950 border border-yellow-800 text-yellow-300 px-4 py-3 rounded-lg mb-4 text-sm">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>
              Changes to config.yaml take effect on the next Hermes session.
            </span>
          </div>

          {error && (
            <div className="bg-red-950 border border-red-800 text-red-300 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col">
            {loading ? (
              <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
                Loading...
              </div>
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="flex-1 w-full bg-transparent text-gray-200 font-mono text-sm p-5 resize-none focus:outline-none"
                style={{ minHeight: "60vh" }}
                spellCheck={false}
              />
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
