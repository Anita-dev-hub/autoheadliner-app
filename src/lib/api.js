import { supabase } from "@/api/Client";

const PAGE = { sort: "created_date", limit: 200 };

export async function listServices({ includeInactive = false } = {}) {
  const query = includeInactive ? {} : { is_active: true };
  const page = await supabase.entities.Service.filter(query, PAGE);
  return page.items;
}

export function getService(id) {
  return supabase.entities.Service.get(id);
}

export function createService(data) {
  return supabase.entities.Service.create(data);
}

export function updateService(id, data) {
  return supabase.entities.Service.update(id, data);
}

export function deleteService(id) {
  return supabase.entities.Service.delete(id);
}

export async function listPortfolio() {
  const page = await supabase.entities.PortfolioProject.filter({}, { sort: "-completed_at", limit: 200 });
  return page.items;
}

export function getProject(id) {
  return supabase.entities.PortfolioProject.get(id);
}

export function createProject(data) {
  return supabase.entities.PortfolioProject.create(data);
}

export function updateProject(id, data) {
  return supabase.entities.PortfolioProject.update(id, data);
}

export function deleteProject(id) {
  return supabase.entities.PortfolioProject.delete(id);
}

export async function listMyRequests(userId) {
  const page = await supabase.entities.ServiceRequest.filter(
    { created_by_id: userId },
    { sort: "-created_date", limit: 200 }
  );
  return page.items;
}

export async function listAllRequests() {
  const page = await supabase.entities.ServiceRequest.filter({}, { sort: "-created_date", limit: 200 });
  return page.items;
}

export function getRequest(id) {
  return supabase.entities.ServiceRequest.get(id);
}

export function createRequest(data) {
  return supabase.entities.ServiceRequest.create(data);
}

export function updateRequest(id, data) {
  return supabase.entities.ServiceRequest.update(id, data);
}

export function deleteRequest(id) {
  return supabase.entities.ServiceRequest.delete(id);
}

function statusCounts(rows) {
  const counts = { total: 0 };
  for (const row of rows || []) {
    counts[row.status] = row.count;
    counts.total += row.count;
  }
  return counts;
}

export async function getRequestStats() {
  const [rows, projects] = await Promise.all([
    supabase.entities.ServiceRequest.aggregate({ query: {}, groupBy: "status" }),
    supabase.entities.PortfolioProject.count({}),
  ]);
  const counts = statusCounts(rows.rows);
  return {
    total: counts.total,
    new: counts.new || 0,
    pending: counts.pending || 0,
    approved: counts.approved || 0,
    inProgress: counts.in_progress || 0,
    completed: counts.completed || 0,
    cancelled: counts.cancelled || 0,
    projects,
  };
}

export async function getMyStats(userId) {
  const rows = await supabase.entities.ServiceRequest.aggregate({
    query: { created_by_id: userId },
    groupBy: "status",
  });
  const counts = statusCounts(rows.rows);
  return { total: counts.total, completed: counts.completed || 0 };
}