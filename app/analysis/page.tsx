"use client";

import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function AnalysisPage() {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem("startup-report");

    if (data) {
      setReport(JSON.parse(data));
    }
  }, []);

  if (!report) return <p>Loading...</p>;
  const downloadPDF = () => {
    const pdf = new jsPDF();
  
    pdf.setFontSize(22);
    pdf.text("Startup Analysis Report", 20, 20);
  
    pdf.setFontSize(14);
    pdf.text(`Score: ${report.validation.score}/10`, 20, 40);
  
    pdf.text(
      `Problem: ${report.validation.problem}`,
      20,
      55,
      { maxWidth: 170 }
    );
  
    pdf.text(
      `Demand: ${report.validation.demand}`,
      20,
      80,
      { maxWidth: 170 }
    );
  
    pdf.text(
      `Feasibility: ${report.validation.feasibility}`,
      20,
      105,
      { maxWidth: 170 }
    );
  
    pdf.save("startup-analysis-report.pdf");
  };
  console.log("REPORT =", report);
console.log("RESEARCH =", report.research);
console.log("ROADMAP =", report.research?.roadmap);
console.log("TEAM =", report.research?.teamRequirements);

  return (
      <main className="min-h-screen bg-zinc-950 text-white p-8">
   <div id="report-content" className="max-w-6xl mx-auto"></div>     <div className="max-w-6xl mx-auto">
   <button
  onClick={downloadPDF}
  className="mb-6 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white"
>
  📄 Export Report as PDF
</button>
    
          <h1 className="mb-10 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-5xl font-bold text-transparent">
            Startup Analysis Report
          </h1>
    {/* Idea Validation */}
<section className="mb-10 rounded-2xl border border-emerald-500/20 bg-zinc-900 p-6 shadow-xl">
  <h2 className="mb-6 text-2xl font-bold text-emerald-400">
    ✅ Idea Validation
  </h2>

  <div className="space-y-4 text-zinc-300">
    <p>
      <strong>Score:</strong> {report.validation.score}/10
    </p>

    <p>
      <strong>Problem:</strong> {report.validation.problem}
    </p>

    <p>
      <strong>Demand:</strong> {report.validation.demand}
    </p>

    <p>
      <strong>Feasibility:</strong> {report.validation.feasibility}
    </p>

    <div>
      <strong>Risks:</strong>
      <ul className="list-disc ml-6 mt-2">
        {report.validation.risks.map(
          (risk: string, i: number) => (
            <li key={i}>{risk}</li>
          )
        )}
      </ul>
    </div>

    <p>
      <strong>Recommendation:</strong>{" "}
      {report.validation.recommendation}
    </p>
  </div>
</section>
{/* Market Research */}
<section className="mb-10 rounded-2xl border border-violet-500/20 bg-zinc-900 p-6 shadow-xl">
  <h2 className="mb-6 text-2xl font-bold text-violet-400">
    📈 Market Research
  </h2>

  <div className="space-y-6">

  <div>
    <h3 className="text-lg font-semibold text-violet-300 mb-2">
      Market Size
    </h3>
    <p className="text-zinc-300">
      {report.research.marketSize}
    </p>
  </div>

  <div>
    <h3 className="text-lg font-semibold text-violet-300 mb-2">
      Competitors
    </h3>

    <div className="flex flex-wrap gap-2">
      {report.research.competitors.map((c:string,i:number)=>(
        <span
          key={i}
          className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300"
        >
          {c}
        </span>
      ))}
    </div>
  </div>

  <div>
    <h3 className="text-lg font-semibold text-violet-300 mb-2">
      Industry Trends
    </h3>

    <div className="space-y-2">
      {report.research.trends.map((t:string,i:number)=>(
        <p key={i}>🚀 {t}</p>
      ))}
    </div>
  </div>

</div>
</section>

{/* MVP Features */}
<section className="mb-10 rounded-2xl border border-cyan-500/20 bg-zinc-900 p-6 shadow-xl">
  <h2 className="mb-6 text-2xl font-bold text-cyan-400">
    🚀 MVP Features
  </h2>

  <ul className="space-y-3 text-zinc-300">
  <ul className="space-y-3 text-zinc-300">
  {report.research.mvpFeatures.map((feature:string,i:number)=>(
    <li key={i}>✅ {feature}</li>
  ))}
</ul>
  </ul>
</section>
{/* Product Roadmap */}
<section className="mb-10 rounded-2xl border border-amber-500/20 bg-zinc-900 p-6 shadow-xl">
  <h2 className="mb-6 text-2xl font-bold text-amber-400">
    📅 Product Roadmap
  </h2>

  <div className="space-y-3 text-zinc-300">
    {report.research.roadmap?.map(
      (step: string, i: number) => (
        <div
          key={i}
          className="rounded-lg bg-zinc-800 p-3"
        >
          {i + 1}. {step}
        </div>
      )
    )}
  </div>
</section>
  
{/* Team Requirements */}
<section className="mb-10 rounded-2xl border border-pink-500/20 bg-zinc-900 p-6 shadow-xl">
  <h2 className="mb-6 text-2xl font-bold text-pink-400">
    👥 Team Requirements
  </h2>

  <div className="space-y-3 text-zinc-300">
  {report.research.teamRequirements?.map(
    (role: string, i: number) => (
      <div
        key={i}
        className="rounded-lg bg-zinc-800 p-3"
      >
        {role}
      </div>
    )
  )}
</div>
</section>
{/* Timeline */}
<section className="mb-10 rounded-2xl border border-green-500/20 bg-zinc-900 p-6 shadow-xl">
  <h2 className="mb-6 text-2xl font-bold text-green-400">
    ⏱ Timeline
  </h2>

  <div className="space-y-3 text-zinc-300">
    {report.research.timeline?.map(
      (item: string, i: number) => (
        <div
          key={i}
          className="rounded-lg bg-zinc-800 p-3"
        >
          📅 {item}
        </div>
      )
    )}
  </div>
</section>
</div>
</main>
);
}