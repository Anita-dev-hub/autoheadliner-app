
import { supabase } from "../lib/supabase";

const PAGE_LIMIT = 200;

// Helper за обработка на Supabase грешки
function handleError(error) {
  if (error) {
    console.error("Supabase error:", error);
    throw error;
  }
}

// SERVICES

export async function listServices({ includeInactive = false } = {}) {
  let query = supabase
    .from("services")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(PAGE_LIMIT);

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  handleError(error);

  return data || [];
}

export async function getService(id) {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("id", id)
    .single();

  handleError(error);
  return data;
}

export async function createService(data) {
  const { data: result, error } = await supabase
    .from("services")
    .insert(data)
    .select()
    .single();

  handleError(error);
  return result;
}

export async function updateService(id, data) {
  const { data: result, error } = await supabase
    .from("services")
    .update(data)
    .eq("id", id)
    .select()
    .single();

  handleError(error);
  return result;
}

export async function deleteService(id) {
  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", id);

  handleError(error);
}

// PORTFOLIO

export async function listPortfolio() {
  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .order("completed_at", {
      ascending: false,
      nullsFirst: false,
    })
    .limit(PAGE_LIMIT);

  handleError(error);
  return data || [];
}

export async function getProject(id) {
  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("id", id)
    .single();

  handleError(error);
  return data;
}

export async function createProject(data) {
  const { data: result, error } = await supabase
    .from("portfolio_projects")
    .insert(data)
    .select()
    .single();

  handleError(error);
  return result;
}

export async function updateProject(id, data) {
  const { data: result, error } = await supabase
    .from("portfolio_projects")
    .update(data)
    .eq("id", id)
    .select()
    .single();

  handleError(error);
  return result;
}

export async function deleteProject(id) {
  const { error } = await supabase
    .from("portfolio_projects")
    .delete()
    .eq("id", id);

  handleError(error);
}

// SERVICE REQUESTS

export async function listMyRequests(userId) {
  const { data, error } = await supabase
    .from("service_requests")
    .select("*")
    .eq("created_by_id", userId)
    .order("created_at", { ascending: false })
    .limit(PAGE_LIMIT);

  handleError(error);
  return data || [];
}

export async function listAllRequests() {
  const { data, error } = await supabase
    .from("service_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(PAGE_LIMIT);

  handleError(error);
  return data || [];
}

export async function getRequest(id) {
  const { data, error } = await supabase
    .from("service_requests")
    .select("*")
    .eq("id", id)
    .single();

  handleError(error);
  return data;
}

export async function createRequest(requestData) {
  if (!requestData || typeof requestData !== "object") {
    throw new Error("Невалидни данни за заявката.");
  }
  
  const { data, error } = await supabase
    .from("service_requests")
    .insert(requestData)
    .select()
    .single();

  handleError(error);
  return data;
}

export async function updateRequest(id, requestData) {
  validateId(id);

  const { data, error } = await supabase
    .from("service_requests")
    .update(requestData)
    .eq("id", id)
    .select()
    .single();

  handleError(error);
  return data;
}

export async function deleteRequest(id) {
  validateId(id);

  const { error } = await supabase
    .from("service_requests")
    .delete()
    .eq("id", id);

  handleError(error);
}

// STATISTICS

export async function getRequestStats() {
  const statuses = [
    "new",
    "pending",
    "approved",
    "in_progress",
    "completed",
    "cancelled",
  ];

  const [statusResults, projectsResult] = await Promise.all([
    Promise.all(
      statuses.map((status) =>
        supabase
          .from("service_requests")
          .select("*", { count: "exact", head: true })
          .eq("status", status)
      )
    ),
    supabase
      .from("portfolio_projects")
      .select("*", { count: "exact", head: true }),
  ]);

  statusResults.forEach(({ error }) => handleError(error));
  handleError(projectsResult.error);

  const counts = {};

  statuses.forEach((status, index) => {
    counts[status] = statusResults[index].count || 0;
  });

  const total = Object.values(counts).reduce(
    (sum, count) => sum + count,
    0
  );

  return {
    total,
    new: counts.new,
    pending: counts.pending,
    approved: counts.approved,
    inProgress: counts.in_progress,
    completed: counts.completed,
    cancelled: counts.cancelled,
    projects: projectsResult.count || 0,
  };
}

export async function getMyStats(userId) {
  const [totalResult, completedResult] = await Promise.all([
    supabase
      .from("service_requests")
      .select("*", { count: "exact", head: true })
      .eq("created_by_id", userId),

    supabase
      .from("service_requests")
      .select("*", { count: "exact", head: true })
      .eq("created_by_id", userId)
      .eq("status", "completed"),
  ]);

  handleError(totalResult.error);
  handleError(completedResult.error);

  return {
    total: totalResult.count || 0,
    completed: completedResult.count || 0,
  };
}
