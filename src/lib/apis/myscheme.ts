// =====================================================
// MyScheme.gov.in API Integration
// Live data enrichment layer for scheme status + deadlines
// =====================================================

const MYSCHEME_BASE = process.env.MYSCHEME_API_BASE || "https://api.myscheme.gov.in/search/v4/schemes";

export interface LiveSchemeData {
  is_active?: boolean;
  deadline?: string;
  beneficiaries_count?: number;
  last_updated?: string;
  application_url?: string;
}

/**
 * Fetch live scheme data from myscheme.gov.in
 * This is the real government API — free, no key needed
 */
export async function fetchLiveSchemeData(schemeName: string): Promise<Record<string, unknown>> {
  try {
    const url = `${MYSCHEME_BASE}?keyword=${encodeURIComponent(schemeName)}&lang=en&pageSize=1&pageNumber=1`;
    const res = await fetch(url, {
      headers: { "Accept": "application/json" },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) return {};
    const data = await res.json();
    const scheme = data?.data?.schemes?.[0];
    if (!scheme) return {};

    return {
      is_active: true,
      deadline: scheme.closingDate || null,
      ministry: scheme.nodalMinistryName || null,
      application_url: scheme.schemeUrl || null,
      beneficiaries: scheme.numberOfBeneficiaries || null,
    };
  } catch {
    return {};
  }
}

/**
 * Search schemes on myscheme.gov.in by profile criteria
 */
export async function searchMyScheme(params: {
  state?: string;
  category?: string;
  keyword?: string;
  page?: number;
}): Promise<unknown[]> {
  try {
    const queryParams = new URLSearchParams({
      lang: "en",
      pageSize: "10",
      pageNumber: String(params.page || 1),
      ...(params.keyword && { keyword: params.keyword }),
      ...(params.state && { state: params.state }),
      ...(params.category && { category: params.category }),
    });

    const res = await fetch(`${MYSCHEME_BASE}?${queryParams}`, {
      headers: { "Accept": "application/json" },
      next: { revalidate: 1800 },
    });

    if (!res.ok) return [];
    const data = await res.json();
    return data?.data?.schemes || [];
  } catch {
    return [];
  }
}

/**
 * Mock live data for development when API is unavailable
 */
export function getMockLiveData(schemeName: string): LiveSchemeData {
  const mockData: Record<string, LiveSchemeData> = {
    "PM Kisan Samman Nidhi": {
      is_active: true,
      deadline: "Ongoing",
      beneficiaries_count: 110000000,
      application_url: "https://pmkisan.gov.in",
    },
    "Ayushman Bharat PM-JAY": {
      is_active: true,
      deadline: "Ongoing",
      application_url: "https://pmjay.gov.in",
    },
    "Pradhan Mantri Mudra Yojana": {
      is_active: true,
      deadline: "Ongoing",
      application_url: "https://mudra.org.in",
    },
  };
  return mockData[schemeName] || { is_active: true };
}
