import { GAS_API_URL } from "@/config";

// Helper for POST requests to GAS
async function gasPost(data: Record<string, unknown>) {
  const response = await fetch(GAS_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return response.json();
}

// Helper for GET requests to GAS
async function gasGet(params: Record<string, string>) {
  const url = new URL(GAS_API_URL);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  const response = await fetch(url.toString());
  return response.json();
}

// Authenticate passkey
export async function authenticatePasskey(passkey: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  return gasPost({ action: "authenticate", passkey });
}

// Clock in a prefect
export async function clockIn(name: string, ic: string): Promise<{
  success: boolean;
  time?: string;
  status?: string;
  problem?: boolean;
  message?: string;
  error?: string;
}> {
  return gasPost({ action: "clockIn", name, ic });
}

// Get analytics data
export async function getAnalytics(): Promise<{
  success: boolean;
  totalToday?: number;
  onTime?: number;
  late?: number;
  lateSerious?: number;
  lateList?: { name: string; time: string; status: string }[];
  problemList?: { name: string; count: number }[];
  error?: string;
}> {
  return gasGet({ action: "analytics" });
}
