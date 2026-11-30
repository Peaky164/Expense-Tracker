import client from "./client";

export async function getSummary(month) {
  const res = await client.get("/dashboard/summary", { params: { month } });
  return res.data;
}

export async function getTrend(period) {
  const res = await client.get("/dashboard/trend", { params: { period } });
  return res.data;
}