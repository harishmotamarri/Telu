"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

interface ComplaintDetail {
  id: string;
  ticket_number: string | null;
  category: string | null;
  response: string | null;
  status: string;
  complaint1: string;
  ai_analysis?: {
    risk_level?: string | null;
    final_decision?: string | null;
    solution_high?: string | null;
  } | null;
  priority_scores?: {
    complexity: string;
    total_complexity_score?: number | null;
  } | null;
}

type Severity = "low" | "medium" | "high" | "critical" | "other";

function getSeverity(complexity?: string | null): Severity {
  switch (complexity?.toLowerCase()) {
    case "low":
      return "low";
    case "medium":
      return "medium";
    case "high":
      return "high";
    case "critical":
      return "critical";
    default:
      return "other";
  }
}

function SubmittingComplaintContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ticketId = searchParams.get("id");
  const { token, loading: authLoading } = useAuth();

  const [complaintData, setComplaintData] = useState<ComplaintDetail | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [severity, setSeverity] = useState<Severity>("other");
  const [lowFlowState, setLowFlowState] = useState<"recommendation" | "feedbackForm" | "solved">("recommendation");
  const [feedbackText, setFeedbackText] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    if (authLoading || !ticketId || !token) return;

    let cancelled = false;

    const fetchComplaintDetails = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/v1/complaints/${ticketId}`, {
          cache: "no-store",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || "Failed to fetch complaint details.");
        }

        const data = await response.json() as ComplaintDetail;
        if (!data.id || data.id !== ticketId) {
          throw new Error("The complaint service returned an unexpected response.");
        }

        if (!cancelled) {
          setComplaintData(data);
          setSeverity(getSeverity(data.priority_scores?.complexity));
          setLoadError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Unable to load complaint details.");
        }
      } finally {
        if (!cancelled) setDetailsLoading(false);
      }
    };

    fetchComplaintDetails();
    return () => {
      cancelled = true;
    };
  }, [ticketId, token, authLoading]);

  const fetchLatestTicketDetails = async () => {
    if (!ticketId || !token) return;
    const response = await fetch(`http://localhost:8000/api/v1/complaints/${ticketId}`, {
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to refresh complaint details.");
    }

    const data = await response.json() as ComplaintDetail;
    setComplaintData(data);
    setSeverity(getSeverity(data.priority_scores?.complexity));
  };

  const handleIssueSolved = async () => {
    if (!ticketId || !token) return;
    try {
      const response = await fetch(`http://localhost:8000/api/v1/complaints/${ticketId}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ customer_feedback: true })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to save complaint feedback.");
      }
      await fetchLatestTicketDetails();
      setLowFlowState("solved");
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to save complaint feedback.");
    }
  };

  const handleSameProblem = () => {
    if (complaintData?.complaint1) {
      setFeedbackText(`"${complaintData.complaint1}" is still recurring and unresolved.`);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketId || !token || !feedbackText.trim()) return;

    setSubmittingFeedback(true);
    try {
      // 1. Update the follow-up complaint text
      const updateResponse = await fetch(`http://localhost:8000/api/v1/complaints/${ticketId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          complaint2: feedbackText,
          status: "IN_PROGRESS"
        })
      });
      if (!updateResponse.ok) {
        const errorData = await updateResponse.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to save the follow-up details.");
      }

      // 2. Submit negative feedback to trigger AI Escalation & High Council
      const response = await fetch(`http://localhost:8000/api/v1/complaints/${ticketId}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ customer_feedback: false })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to escalate the complaint.");
      }
      await fetchLatestTicketDetails();
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to submit complaint feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const pageError = loadError ||
    (!ticketId
      ? "The complaint ID is missing from this page."
      : !authLoading && !token
        ? "Your session has expired. Sign in again to view this complaint."
        : null);

  return (
    <main className="p-6 md:p-12 space-y-8 max-w-3xl w-full mx-auto font-sans">
      {pageError ? (
        <section role="alert" className="space-y-4 rounded border border-red-200 bg-red-50 p-6 text-red-800">
          <h1 className="text-xl font-semibold">Could not load complaint details</h1>
          <p className="text-sm">{pageError}</p>
          <button
            type="button"
            onClick={() => router.push("/customer/dashboard")}
            className="rounded bg-[#1E0A2D] px-4 py-2 text-sm text-white"
          >
            Back to Dashboard
          </button>
        </section>
      ) : detailsLoading ? (
        <p role="status" className="rounded border border-border-beige bg-card-bg p-8 text-center text-sm text-plum">
          Loading your saved complaint and triage results...
        </p>
      ) : !complaintData ? (
        <section role="alert" className="space-y-4 rounded border border-red-200 bg-red-50 p-6 text-red-800">
          <h1 className="text-xl font-semibold">Could not load complaint details</h1>
          <p className="text-sm">The complaint was not returned by the service.</p>
        </section>
      ) : (
        <div className="space-y-8">
          <div className="p-6 bg-card-bg border border-green-200 bg-green-50/10 rounded shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xl font-serif">
                ✓
              </div>
              <div>
                <h1 className="text-2xl font-serif font-semibold">Complaint submitted</h1>
                <p className="text-sm text-plum">Your saved complaint and triage results are shown below.</p>
              </div>
            </div>
            <div className="text-left md:text-right font-mono text-xs text-plum">
              <span>TICKET NUMBER</span>
              <p className="font-semibold text-foreground mt-1">{complaintData.ticket_number || complaintData.id}</p>
            </div>
          </div>

          <div className="bg-card-bg border border-border-beige rounded shadow-sm overflow-hidden">
            <div className="p-5 border-b border-border-beige flex items-center gap-2">
              <h2 className="text-base font-serif font-semibold">Triage Readouts</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-x divide-border-beige border-b border-border-beige">
              <div className="p-5 space-y-1">
                <span className="text-[10px] font-mono text-plum uppercase block">Category</span>
                <p className="font-medium text-sm">{complaintData.category || "Not classified"}</p>
              </div>
              <div className="p-5 space-y-1">
                <span className="text-[10px] font-mono text-plum uppercase block">Priority</span>
                <p className="font-medium text-sm font-mono text-accent font-semibold">
                  {complaintData.priority_scores?.complexity || "Not provided"}
                </p>
              </div>
              <div className="p-5 space-y-1">
                <span className="text-[10px] font-mono text-plum uppercase block">Risk level</span>
                <p className="font-medium text-sm">{complaintData.ai_analysis?.risk_level || "Not provided"}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border-b border-border-beige">
              <div className="p-5 space-y-1">
                <span className="text-[10px] font-mono text-plum uppercase block">Priority score</span>
                <p className="font-medium text-sm">
                  {complaintData.priority_scores?.total_complexity_score ?? "Not provided"}
                </p>
              </div>
              <div className="p-5 space-y-1">
                <span className="text-[10px] font-mono text-plum uppercase block">AI decision</span>
                <p className="font-medium text-sm">
                  {complaintData.ai_analysis?.final_decision || "Not provided"}
                </p>
              </div>
            </div>

            <div className="p-5 border-b border-border-beige">
              <span className="text-[10px] font-mono text-plum uppercase block">Complaint</span>
              <p className="mt-1 text-sm text-foreground">{complaintData.complaint1}</p>
            </div>

            {severity !== "high" &&
            severity !== "critical" &&
            complaintData.status !== "ESCALATED" ? (
              <div className="p-6 space-y-6">
                {lowFlowState === "recommendation" && (
                  <div className="space-y-4">
                    <div className="bg-purple-50 p-5 rounded border border-purple-200 space-y-3">
                      <span className="text-xs font-mono text-accent uppercase font-bold block">Recommended Resolution</span>
                      <p className="text-sm text-plum leading-relaxed">
                        {complaintData.response || "The triage service did not provide resolution guidance."}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleIssueSolved}
                        className="px-4 py-2 bg-green-600 text-white text-xs font-semibold rounded hover:bg-green-700 transition-colors cursor-pointer"
                      >
                        ✓ Issue Solved
                      </button>
                      <button
                        type="button"
                        onClick={() => setLowFlowState("feedbackForm")}
                        className="px-4 py-2 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded hover:bg-red-100 transition-colors cursor-pointer"
                      >
                        ✗ Still Facing Issue
                      </button>
                    </div>
                  </div>
                )}

                {lowFlowState === "solved" && (
                  <div className="p-5 bg-green-50 border border-green-200 text-green-800 rounded text-sm font-medium">
                    ✓ Your feedback was saved. Current ticket status: {complaintData.status}.
                  </div>
                )}

                {lowFlowState === "feedbackForm" && (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-4 animate-fade-in">
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-plum uppercase block" htmlFor="recheckDesc">
                        Please describe the issue once again (clarify what didn&apos;t work):
                      </label>
                      <textarea
                        id="recheckDesc"
                        required
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Detail the remaining symptoms..."
                        rows={3}
                        className="w-full p-3 bg-background border border-border-beige rounded text-xs focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={submittingFeedback}
                        className="px-4 py-2 bg-[#1E0A2D] text-white text-xs font-semibold rounded hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        {submittingFeedback ? "Submitting..." : "Submit Issue Details"}
                      </button>
                      <button
                        type="button"
                        onClick={handleSameProblem}
                        className="px-4 py-2 bg-purple-50 text-accent border border-purple-200 text-xs font-semibold rounded hover:bg-purple-100 transition-colors cursor-pointer"
                      >
                        Same Problem
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div className="bg-purple-50 p-5 rounded border border-purple-200 space-y-3">
                  <span className="text-xs font-mono text-accent uppercase font-bold block">Triage resolution</span>
                  <p className="text-sm text-plum leading-relaxed">
                    {complaintData.ai_analysis?.solution_high ||
                      complaintData.response ||
                      "The triage service did not provide resolution guidance."}
                  </p>
                  <p className="text-xs text-plum">Current ticket status: {complaintData.status}</p>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => router.push("/customer/dashboard")}
              className="px-6 py-3 bg-[#1E0A2D] hover:bg-[#2F1442] text-white text-sm font-medium rounded transition-colors cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function SubmittingComplaintPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-sm text-plum">Loading triage console...</div>}>
      <SubmittingComplaintContent />
    </Suspense>
  );
}
