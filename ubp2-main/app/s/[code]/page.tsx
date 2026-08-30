

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { parseUbp } from "@/lib/ubpParser";
import { resolveToExplorerUrl } from "@/lib/ubpResolver";
import Link from "next/link";

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function ShortLinkPage({ params }: PageProps) {
  const { code } = await params;

  try {
    
    const supabase = createSupabaseServerClient();

    
    const { data, error } = await supabase
      .from("ubp_short_links")
      .select("full_ubp, clicks")
      .eq("id", code)
      .single();

    
    if (error || !data) {
      return (
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-semibold text-neutral-100">
              Short link not found
            </h1>
            <p className="text-neutral-400">
              The short code <code className="font-mono bg-neutral-800 px-2 py-1 rounded text-neutral-200">{code}</code> does not exist.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
            >
              Go to Home
            </Link>
          </div>
        </div>
      );
    }

    
    
    void (async () => {
      try {
        await supabase
          .from("ubp_short_links")
          .update({ clicks: (data.clicks || 0) + 1 })
          .eq("id", code);
      } catch {
        
      }
    })();

    
    let parsed;
    try {
      parsed = parseUbp(data.full_ubp);
    } catch (parseError) {
      return (
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-semibold text-neutral-100">
              Invalid UBP
            </h1>
            <p className="text-neutral-400">
              The stored UBP is invalid and cannot be resolved.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
            >
              Go to Home
            </Link>
          </div>
        </div>
      );
    }

    
    const explorerUrl = resolveToExplorerUrl(parsed);

    if (!explorerUrl) {
      return (
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
          <div className="text-center space-y-6">
            <h1 className="text-2xl font-semibold text-neutral-100">
              Unsupported UBP
            </h1>
            <p className="text-neutral-400">
              This UBP cannot be resolved to an explorer URL.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
            >
              Go to Home
            </Link>
          </div>
        </div>
      );
    }

    
    redirect(explorerUrl);
  } catch (error) {
    console.error("Short link redirect error:", error);
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
        <div className="text-center space-y-6">
          <h1 className="text-2xl font-semibold text-neutral-100">
            Error
          </h1>
          <p className="text-neutral-400">
            An error occurred while processing the short link.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
          >
            Go to Home
          </Link>
        </div>
      </div>
    );
  }
}

