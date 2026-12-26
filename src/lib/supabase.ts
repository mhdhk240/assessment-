const DEFAULT_SUPABASE_URL = "https://vbunyghuffqghmbigner.supabase.co";

export interface AssessmentSubmissionRecord {
  id: string;
  created_at: string;
  mentee_name: string;
  holland_code: string | null;
  completed_modules: number;
  report_data: Record<string, unknown>;
  ai_report: Record<string, unknown> | null;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim();

  if (!key) return null;
  return { url: url.replace(/\/+$/, ""), key };
}

export async function insertSubmission(payload: {
  mentee_name: string;
  holland_code: string | null;
  completed_modules: number;
  report_data: Record<string, unknown>;
  ai_report: Record<string, unknown> | null;
}): Promise<{ ok: true; record: AssessmentSubmissionRecord } | { ok: false; error: string; status: number }> {
  const config = getSupabaseConfig();
  if (!config) {
    return {
      ok: false,
      status: 503,
      error:
        "Supabase API key is not configured. Add NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY) in Vercel Environment Variables.",
    };
  }

  const res = await fetch(`${config.url}/rest/v1/assessment_submissions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return {
      ok: false,
      status: res.status,
      error: `Supabase insert failed (${res.status}): ${detail.slice(0, 200)}`,
    };
  }

  const rows = (await res.json()) as AssessmentSubmissionRecord[];
  return { ok: true, record: rows[0] };
}

export async function listSubmissions(): Promise<
  { ok: true; records: AssessmentSubmissionRecord[] } | { ok: false; error: string; status: number }
> {
  const config = getSupabaseConfig();
  if (!config) {
    return {
      ok: false,
      status: 503,
      error:
        "Supabase API key is not configured. Add NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY) in Vercel Environment Variables.",
    };
  }

  const res = await fetch(
    `${config.url}/rest/v1/assessment_submissions?select=*&order=created_at.desc&limit=100`,
    {
      method: "GET",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return {
      ok: false,
      status: res.status,
      error: `Supabase fetch failed (${res.status}): ${detail.slice(0, 200)}`,
    };
  }

  const records = (await res.json()) as AssessmentSubmissionRecord[];
  return { ok: true, records };
}
