
import { supabase } from "@/api/Client";

const SERVICES_TABLE = "services";
const PROJECTS_TABLE = "portfolio_projects";
const REQUESTS_TABLE = "service_requests";

function throwIfError(error) {
  if (error) {
    throw error;
  }
}

function statusCounts(rows = []) {
  const counts = {
    total: rows.length,
    new: 0,
    pending: 0,
    approved: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const row of rows) {
    if (Object.prototype.hasOwnProperty.call(counts, row.status)) {
      counts[row.status] += 1;
    }
  }

  return counts;
}

// =========================================
// SERVICES
// =========================================

export async function listServices({ includeInactive = false } = {}) {
  let query = supabase
    .from(SERVICES_TABLE)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  throwIfError(error);
  return data ?? [];
}

export async function getService(id) {
  const { data, error } = await supabase
    .from(SERVICES_TABLE)
    .select("*")
    .eq("id", id)
    .single();

  throwIfError(error);
  return data;
}

export async function createService(data) {
  const { data: created, error } = await supabase
    .from(SERVICES_TABLE)
    .insert(data)
    .select()
    .single();

  throwIfError(error);
  return created;
}

export async function updateService(id, data) {
  const { data: updated, error } = await supabase
    .from(SERVICES_TABLE)
    .update(data)
    .eq("id", id)
    .select()
    .single();

  throwIfError(error);
  return updated;
}

export async function deleteService(id) {
  const { error } = await supabase
    .from(SERVICES_TABLE)
    .delete()
    .eq("id", id);

  throwIfError(error);
}

// =========================================
// PORTFOLIO PROJECTS
// Requires public.portfolio_projects table.
// =========================================

export async function listPortfolio() {
  const { data, error } = await supabase
    .from(PROJECTS_TABLE)
    .select("*")
    .order("completed_at", { ascending: false });

  throwIfError(error);
  return data ?? [];
}

export async function getProject(id) {
  const { data, error } = await supabase
    .from(PROJECTS_TABLE)
    .select("*")
    .eq("id", id)
    .single();

  throwIfError(error);
  return data;
}

export async function createProject(data) {
  const { data: created, error } = await supabase
    .from(PROJECTS_TABLE)
    .insert(data)
    .select()
    .single();

  throwIfError(error);
  return created;
}

export async function updateProject(id, data) {
  const { data: updated, error } = await supabase
    .from(PROJECTS_TABLE)
    .update(data)
    .eq("id", id)
    .select()
    .single();

  throwIfError(error);
  return updated;
}

export async function deleteProject(id) {
  const { error } = await supabase
    .from(PROJECTS_TABLE)
    .delete()
    .eq("id", id);

  throwIfError(error);
}

// =========================================
// SERVICE REQUESTS
// Requires public.service_requests table.
// =========================================

export async function listMyRequests(userId) {
  if (!userId) {
    throw new Error("Необходим е идентификатор на потребителя.");
  }

  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .select("*")
    .eq("created_by_id", userId)
    .order("created_at", { ascending: false });

  throwIfError(error);
  return data ?? [];
}

export async function listAllRequests() {
  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  throwIfError(error);
  return data ?? [];
}

export async function getRequest(id) {
  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .select("*")
    .eq("id", id)
    .single();

  throwIfError(error);
  return data;
}

export async function createRequest(data) {
  const { data: created, error } = await supabase
    .from(REQUESTS_TABLE)
    .insert(data)
    .select()
    .single();

  throwIfError(error);
  return created;
}

export async function updateRequest(id, data) {
  const { data: updated, error } = await supabase
    .from(REQUESTS_TABLE)
    .update(data)
    .eq("id", id)
    .select()
    .single();

  throwIfError(error);
  return updated;
}

export async function deleteRequest(id) {
  const { error } = await supabase
    .from(REQUESTS_TABLE)
    .delete()
    .eq("id", id);

  throwIfError(error);
}

// =========================================
// STATISTICS
// =========================================

export async function getRequestStats() {
  const [
    { data: requests, error: requestsError },
    { count: projects, error: projectsError },
  ] = await Promise.all([
    supabase
      .from(REQUESTS_TABLE)
      .select("status"),

    supabase
      .from(PROJECTS_TABLE)
      .select("id", { count: "exact", head: true }),
  ]);

  throwIfError(requestsError);
  throwIfError(projectsError);

  const counts = statusCounts(requests ?? []);

  return {
    total: counts.total,
    new: counts.new,
    pending: counts.pending,
    approved: counts.approved,
    inProgress: counts.in_progress,
    completed: counts.completed,
    cancelled: counts.cancelled,
    projects: projects ?? 0,
  };
}

export async function getMyStats(userId) {
  if (!userId) {
    throw new Error("Необходим е идентификатор на потребителя.");
  }

  const { data, error } = await supabase
    .from(REQUESTS_TABLE)
    .select("status")
    .eq("created_by_id", userId);

  throwIfError(error);

  const counts = statusCounts(data ?? []);

  return {
    total: counts.total,
    completed: counts.completed,
  };
}
