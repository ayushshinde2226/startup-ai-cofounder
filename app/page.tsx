"use client";

import { useState } from "react"; 
import type { ResearchResult } from "@/types/startup";
import { useRouter } from "next/navigation";

function ResultContent({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1 text-sm leading-relaxed text-zinc-300">
      {lines.map((line, index) => {
        if (line.startsWith("# ")) {
          return (
            <h3
              key={index}
              className="mt-5 first:mt-0 text-base font-semibold text-violet-300"
            >
              {line.replace(/^#\s+/, "")}
            </h3>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h4
              key={index}
              className="mt-3 text-sm font-semibold text-zinc-200"
            >
              {line.replace(/^##\s+/, "")}
            </h4>
          );
        }
        if (line.trim() === "") {
          return <div key={index} className="h-2" />;
        }
        return (
          <p key={index} className="whitespace-pre-wrap">
            {line}
          </p>
        );
      })}
    </div>
  );
}

function ResearchSection({ research }: { research: ResearchResult }) {
  return (
    <section className="mt-8 rounded-2xl border border-cyan-900/50 bg-gradient-to-b from-cyan-950/30 to-zinc-950 p-6 shadow-2xl">
      <div className="mb-4 flex items-center gap-2 border-b border-zinc-800 pb-4">
        <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400" />
        <h2 className="text-lg font-semibold text-zinc-100">Market Research</h2>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-cyan-400">
            Market Size
          </h3>
          <p className="text-sm leading-relaxed text-zinc-300">
            {research.marketSize || "No market size data available."}
          </p>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-cyan-400">
            Competitors
          </h3>
          {research.competitors.length > 0 ? (
            <ul className="space-y-2">
              {research.competitors.map((competitor, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-sm text-zinc-300 before:content-['•'] before:text-cyan-500"
                >
                  {competitor}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500">No competitors identified.</p>
          )}
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-cyan-400">
            Industry Trends
          </h3>
          {research.trends.length > 0 ? (
            <ul className="space-y-2">
              {research.trends.map((trend, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-sm text-zinc-300 before:content-['→'] before:text-cyan-500"
                >
                  {trend}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500">No trends identified.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const router = useRouter();
  const [idea, setIdea] = useState("");
  const [targetMarket, setTargetMarket] = useState("");
  const [result, setResult] = useState("");
  const [research, setResearch] = useState<ResearchResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<"research" | "analysis" | null>(
    null
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [step, setStep] = useState(1);
  const [validation, setValidation] = useState<any>(null);

  async function analyzeIdea() {

    if (!idea.trim() && !pdfFile) {
      setError("Provide startup idea or upload a PDF.");
      return;
    }
  
    if (!targetMarket.trim()) {
      setError("Please specify your target market.");
      return;
    }
    setStep(1);
    setLoading(true);
    setError("");
    setResult("");
    setResearch(null);
    const validateRes = await fetch("/api/validate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        idea,
      }),
    });
    
    const validateData = await validateRes.json();
    
    if (!validateData.success) {
      setError("Validation failed.");
      setLoading(false);
      return;
    }
    
    setValidation(validateData.validation);
    setStep(2);

    try {
      let pdfText = "";

      if (pdfFile) {
        const formData = new FormData();
        formData.append("file", pdfFile);
    
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
    
        const uploadData = await uploadRes.json();
    
        if (!uploadData.success) {
          setError("Failed to process PDF.");
          return;
        }
    
        pdfText = uploadData.text;
      }
    
      setLoadingStage("research");
      const researchRes = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          targetMarket,
          pdfText,
        }),
      });

      const researchData = await researchRes.json();

      if (!researchRes.ok || !researchData.success) {
        setError(
          researchData.error || "Research failed. Please try again."
        );
        return;
      }

      setResearch(researchData.research);

      setLoadingStage("analysis");
      const chatRes = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: idea,
          targetMarket,
          research: researchData.research,
          pdfText,
        }),
      });

      const chatData = await chatRes.json();

      if (!chatRes.ok || !chatData.success) {
        setError(chatData.error || "Analysis failed. Please try again.");
        return;
      }
      sessionStorage.setItem(
        "startupAnalysis",
        chatData.reply
      );
      
      sessionStorage.setItem(
        "startupResearch",
        JSON.stringify(researchData.research)
      );
      
      const reportData = {
        validation: validateData.validation,
        research: researchData.research,
        analysis: chatData.reply,
      };
      console.log(reportData);
      
      localStorage.setItem(
        "startup-report",
        JSON.stringify(reportData)
      );
      
      router.push("/analysis");
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
      setLoadingStage(null);
    }
    }
  const loadingMessage =
    loadingStage === "research"
      ? "Research agent is searching the web for competitors, trends, and market data..."
      : loadingStage === "analysis"
        ? "Cofounder is analyzing your idea with research insights..."
        : "Working...";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
  <div className="flex items-center justify-between text-xs text-zinc-400">
    <span className={step >= 1 ? "text-violet-400" : ""}>
      1. Validate Idea
    </span>

    <span className={step >= 2 ? "text-violet-400" : ""}>
      2. Plan Product
    </span>

    <span className={step >= 3 ? "text-violet-400" : ""}>
      3. Research Market
    </span>
  </div>

  <div className="mt-2 h-2 rounded-full bg-zinc-800">
    <div
      className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all"
      style={{
        width:
          step === 1
            ? "33%"
            : step === 2
            ? "66%"
            : "100%",
      }}
    />
  </div>
</div>
        <header className="mb-10 text-center sm:text-left">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-violet-400">
            AI-powered startup advisor
          </p>
          <h1 className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
            Startup AI Cofounder
          </h1>
          <p className="mt-3 max-w-xl text-zinc-400">
            Describe your idea, define your market, and get live web research plus
            a structured cofounder analysis.
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-xl backdrop-blur-sm">
          <label
            htmlFor="startup-idea"
            className="mb-2 block text-sm font-medium text-zinc-300"
          >
            Your startup idea
          </label>
          <textarea
            id="startup-idea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            className="w-full resize-y rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100 placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            rows={5}
            placeholder="e.g. A B2B SaaS that helps indie coffee roasters manage wholesale orders and inventory..."
            disabled={loading}
          />
<div className="mt-4">
  <label className="block mb-2 text-sm font-medium text-zinc-300">
    Upload Startup PDF
  </label>

  <input
    type="file"
    accept=".pdf"
    onChange={(e) => {
      if (e.target.files?.[0]) {
        setPdfFile(e.target.files[0]);
      }
    }}
    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100"
  />
</div>
          <label
            htmlFor="target-market"
            className="mb-2 mt-4 block text-sm font-medium text-zinc-300"
          >
            Target market
          </label>
          <input
            id="target-market"
            type="text"
            value={targetMarket}
            onChange={(e) => setTargetMarket(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100 placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            placeholder="e.g. US specialty coffee roasters, 10–50 employees"
            disabled={loading}
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={analyzeIdea}
              disabled={
                loading ||
                (!idea.trim() && !pdfFile) ||
                !targetMarket.trim()
              }
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-violet-500 hover:to-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {loadingStage === "research" ? "Researching..." : "Analyzing..."}
                </>
              ) : (
                "Analyze Idea"
              )}
            </button>
            {loading && (
              <p className="text-sm text-zinc-500">{loadingMessage}</p>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}
        </section>

        {result && (
          <section className="mt-8 rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900/80 to-zinc-950 p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-2 border-b border-zinc-800 pb-4">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              <h2 className="text-lg font-semibold text-zinc-100">
                Cofounder Analysis
              </h2>
            </div>
            <ResultContent text={result} />
          </section>
        )}
      </div>
    </main>
  );
}
