import { FaCloudUploadAlt, FaCloudDownloadAlt, FaFilePdf } from "react-icons/fa";
import React, { useContext, useState } from "react";
import { ResumeContext } from "../../pages/builder";
import { extractTextFromPDF } from "../../utils/pdfParser";

const LoadUnload = () => {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState(null);

  // ── Load backup (JSON) ──────────────────────────────────────
  const handleLoad = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const resumeData = JSON.parse(event.target.result);
      setResumeData(resumeData);
    };
    reader.readAsText(file);
  };

  // ── Save (JSON) ─────────────────────────────────────────────
  const handleDownload = (data, filename, event) => {
    event.preventDefault();
    const jsonData = JSON.stringify(data);
    const blob = new Blob([jsonData], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  // ── Load from PDF ───────────────────────────────────────────
  const handlePdfLoad = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setPdfLoading(true);
    setPdfError(null);

    try {
      // Step 1: Extract text client-side
      const text = await extractTextFromPDF(file);

      if (!text || text.trim().length < 20) {
        throw new Error("Could not extract text from this PDF. Make sure it is not a scanned image.");
      }

      // Step 2: Send to AI API
      const response = await fetch("/api/parse-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to parse resume. Please try again.");
      }

      // Step 3: Fill the resume form
      setResumeData(data.resumeData);
    } catch (err) {
      console.error("PDF load error:", err);
      setPdfError(err.message || "Something went wrong. Please try again.");
    } finally {
      setPdfLoading(false);
      // Reset input so the same file can be reloaded if needed
      event.target.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-3 mb-4">
      <div className="flex flex-wrap gap-4 justify-center">
        {/* Load JSON */}
        <div className="inline-flex flex-row items-center gap-2">
          <h2 className="text-[1.2rem] text-white">Load Data</h2>
          <label className="p-2 text-white bg-zinc-800 rounded cursor-pointer hover:bg-zinc-700 transition-colors">
            <FaCloudUploadAlt className="text-[1.2rem] text-white" />
            <input
              aria-label="Load Data"
              type="file"
              className="hidden"
              onChange={handleLoad}
              accept=".json"
            />
          </label>
        </div>

        {/* Save JSON */}
        <div className="inline-flex flex-row items-center gap-2">
          <h2 className="text-[1.2rem] text-white">Save Data</h2>
          <button
            aria-label="Save Data"
            className="p-2 text-white bg-zinc-800 rounded hover:bg-zinc-700 transition-colors"
            onClick={(event) =>
              handleDownload(
                resumeData,
                resumeData.name + " by ATSResume.json",
                event
              )
            }
          >
            <FaCloudDownloadAlt className="text-[1.2rem] text-white" />
          </button>
        </div>

        {/* Load from PDF */}
        <div className="inline-flex flex-row items-center gap-2">
          <h2 className="text-[1.2rem] text-white">Load from PDF</h2>
          <label
            className={`p-2 text-white rounded cursor-pointer transition-colors ${pdfLoading
                ? "bg-zinc-700 cursor-not-allowed opacity-60"
                : "bg-red-700 hover:bg-red-600"
              }`}
            title="Upload your existing PDF resume and AI will fill all fields automatically"
          >
            {pdfLoading ? (
              <svg
                className="animate-spin text-[1.2rem] w-5 h-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
            ) : (
              <FaFilePdf className="text-[1.2rem] text-white" />
            )}
            <input
              aria-label="Load from PDF"
              type="file"
              className="hidden"
              onChange={handlePdfLoad}
              accept=".pdf"
              disabled={pdfLoading}
            />
          </label>
        </div>
      </div>

      {/* Processing message */}
      {pdfLoading && (
        <p className="text-center text-sm text-yellow-300 animate-pulse">
          🤖 AI is reading your resume… This may take a few seconds.
        </p>
      )}

      {/* Error message */}
      {pdfError && (
        <div className="flex items-start gap-2 bg-red-900/60 border border-red-500 rounded px-3 py-2 text-sm text-red-200">
          <span className="mt-0.5">⚠️</span>
          <span>{pdfError}</span>
          <button
            className="ml-auto text-red-400 hover:text-white"
            onClick={() => setPdfError(null)}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export default LoadUnload;
