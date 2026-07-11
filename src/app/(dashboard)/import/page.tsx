"use client";

import { useState, useRef } from "react";
import { Upload, X, CheckCircle, AlertCircle } from "lucide-react";
import { Select } from "@/components/Select";

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number } | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const expectedFields = ["date", "description", "amount", "category", "type"];

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setError("");

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split("\n").filter((l) => l.trim());
      if (lines.length < 2) {
        setError("CSV must have a header row and at least one data row.");
        return;
      }
      const h = lines[0].split(",").map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
      setHeaders(h);
      setPreview(lines.slice(1, 6).map((l) => l.split(",").map((c) => c.trim().replace(/^"(.*)"$/, "$1"))));

      const auto: Record<string, string> = {};
      for (const field of expectedFields) {
        const match = h.find((head) => head.toLowerCase().includes(field));
        if (match) auto[field] = match;
      }
      setMapping(auto);
    };
    reader.readAsText(f);
  }

  async function handleImport() {
    if (!file || !mapping.date || !mapping.description || !mapping.amount) {
      setError("Map at least Date, Description, and Amount columns.");
      return;
    }

    setImporting(true);
    setError("");

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split("\n").filter((l) => l.trim());
      const dataLines = lines.slice(1);

      let success = 0;
      let failed = 0;

      for (const line of dataLines) {
        const values = line.split(",").map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
        const row: Record<string, string> = {};
        headers.forEach((h, i) => { row[h] = values[i]; });

        try {
          const date = row[mapping.date];
          const description = row[mapping.description];
          const amount = parseFloat(row[mapping.amount]);
          const category = mapping.category ? (row[mapping.category] || "Other") : "Other";
          const type = mapping.type ? (row[mapping.type] || "expense") : amount >= 0 ? "income" : "expense";

          if (isNaN(amount)) { failed++; continue; }

          const accountsRes = await fetch("/api/accounts");
          const accountsData = await accountsRes.json();
          const defaultAccount = accountsData.accounts?.[0];
          if (!defaultAccount) { failed++; continue; }

          const res = await fetch("/api/transactions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accountId: defaultAccount.id,
              amount: Math.abs(amount),
              type: type === "income" ? "income" : "expense",
              category,
              description,
              date: date || new Date().toISOString().split("T")[0],
            }),
          });

          if (res.ok) success++;
          else failed++;
        } catch {
          failed++;
        }
      }

      setResult({ success, failed });
      setImporting(false);
    };
    reader.readAsText(file);
  }

  function reset() {
    setFile(null);
    setPreview([]);
    setHeaders([]);
    setMapping({});
    setResult(null);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-2xl">
      <h1 className="text-xl sm:text-2xl font-bold text-gradient">Import CSV</h1>

      <div className="card-glass rounded-xl p-4 sm:p-6">
        {!file ? (
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 sm:p-12 cursor-pointer hover:border-blue-500 transition-colors">
            <Upload className="w-8 h-8 sm:w-12 sm:h-12 text-slate-400 mb-4" />
            <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-300">Click to upload CSV</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Bank exported CSV files</p>
            <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-900 dark:text-white">{file.name}</p>
              <button onClick={reset} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">{error}</div>
            )}

            {headers.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Map CSV columns to fields:</p>
                <div className="space-y-2">
                  {expectedFields.map((field) => (
                    <div key={field} className="flex items-center gap-2 sm:gap-3 text-sm">
                      <span className="w-20 sm:w-24 font-medium text-slate-700 dark:text-slate-300 capitalize">{field}</span>
                      <Select
                        value={mapping[field] || ""}
                        onChange={(v) => setMapping({ ...mapping, [field]: v })}
                        options={[
                          { value: "", label: "-- Skip --" },
                          ...headers.map((h) => ({ value: h, label: h })),
                        ]}
                        className="flex-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {preview.length > 0 && (
              <div className="overflow-x-auto">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Preview (first {preview.length} rows):</p>
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-700">
                      {headers.map((h) => <th key={h} className="px-2 py-1 text-left font-medium text-slate-600 dark:text-slate-300">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                        {row.map((cell, j) => <td key={j} className="px-2 py-1 text-slate-700 dark:text-slate-300">{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {result ? (
              <div className={`p-4 rounded-lg flex items-start gap-3 ${result.failed > 0 ? "bg-yellow-50 dark:bg-yellow-900/20" : "bg-green-50 dark:bg-green-900/20"}`}>
                {result.failed > 0 ? <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" /> : <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />}
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Import complete</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{result.success} imported, {result.failed} failed</p>
                </div>
              </div>
            ) : (
              <button onClick={handleImport} disabled={importing}
                className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
                {importing ? "Importing..." : `Import ${preview.length > 0 ? `${file ? "All" : ""} Transactions` : "Transactions"}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
