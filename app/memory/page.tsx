"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getMemory, updateMemory } from "@/lib/api";
import { Save, RefreshCw } from "lucide-react";

type MemoryTarget = "memory" | "user_profile";

export default function MemoryPage() {
  const [memoryText, setMemoryText] = useState("");
  const [profileText, setProfileText] = useState("");
  const [activeTab, setActiveTab] = useState<MemoryTarget>("memory");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await getMemory();
      setMemoryText(
        typeof data.memory === "string"
          ? data.memory
          : JSON.stringify(data.memory || {}, null, 2)
      );
      setProfileText(
        typeof data.user_profile === "string"
          ? data.user_profile
          : JSON.stringify(data.user_profile || {}, null, 2)
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load memory");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const content = activeTab === "memory" ? memoryText : profileText;
      await updateMemory(activeTab === "memory" ? "memory" : "user_profile", content);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const currentText = activeTab === "memory" ? memoryText : profileText;
  const setCurrentText = activeTab === "memory" ? setMemoryText : setProfileText;

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Memory</h1>
              <p className="text-gray-400 mt-1">View and edit agent memory</p>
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

          {error && (
            <div className="bg-red-950 border border-red-800 text-red-300 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 mb-4 bg-gray-900 border border-gray-800 rounded-lg p-1 w-fit">
            {(["memory", "user_profile"] as MemoryTarget[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                  activeTab === tab
                    ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab === "memory" ? "Agent Memory" : "User Profile"}
              </button>
            ))}
          </div>

          {/* Editor */}
          <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col">
            {loading ? (
              <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
                Loading...
              </div>
            ) : (
              <textarea
                value={currentText}
                onChange={(e) => setCurrentText(e.target.value)}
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
