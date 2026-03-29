"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getSkills, getSkill } from "@/lib/api";
import { BookOpen, ChevronRight, X } from "lucide-react";

interface Skill {
  name: string;
  description: string;
  category: string;
  path: string;
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [skillContent, setSkillContent] = useState("");
  const [loadingSkill, setLoadingSkill] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getSkills()
      .then((data) => setSkills(data.skills))
      .finally(() => setLoading(false));
  }, []);

  async function openSkill(name: string) {
    setSelected(name);
    setLoadingSkill(true);
    try {
      const data = await getSkill(name);
      setSkillContent(data.content);
    } finally {
      setLoadingSkill(false);
    }
  }

  // Group by category
  const filtered = skills.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filtered.reduce(
    (acc, skill) => {
      const cat = skill.category || "general";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(skill);
      return acc;
    },
    {} as Record<string, Skill[]>
  );

  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">Skills</h1>
            <p className="text-gray-400 mt-1">
              {skills.length} skills available
            </p>
          </div>

          <input
            type="text"
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 mb-6 text-sm"
          />

          {loading ? (
            <div className="text-gray-500 text-sm">Loading skills...</div>
          ) : (
            <div className="space-y-6">
              {Object.entries(grouped).sort().map(([cat, items]) => (
                <div key={cat}>
                  <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    {cat}
                  </h2>
                  <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
                    {items.map((skill) => (
                      <button
                        key={skill.name}
                        onClick={() => openSkill(skill.name)}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800 text-left transition group"
                      >
                        <div className="flex items-center gap-3">
                          <BookOpen
                            size={15}
                            className="text-yellow-500 shrink-0"
                          />
                          <div>
                            <div className="text-white text-sm font-medium">
                              {skill.name}
                            </div>
                            {skill.description && (
                              <div className="text-gray-500 text-xs mt-0.5 line-clamp-1">
                                {skill.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <ChevronRight
                          size={14}
                          className="text-gray-600 group-hover:text-gray-400"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Skill detail panel */}
        {selected && (
          <div className="w-96 bg-gray-900 border-l border-gray-800 flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold">{selected}</h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-5">
              {loadingSkill ? (
                <div className="text-gray-500 text-sm">Loading...</div>
              ) : (
                <pre className="text-gray-300 text-xs font-mono whitespace-pre-wrap">
                  {skillContent}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
