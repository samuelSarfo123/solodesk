import { supabase } from "../../lib/Supabase.js";

const projectFields = `
  id,
  client_id,
  title,
  description,
  budget,
  currency,
  status,
  due_date,
  created_at,
  client:freelancer_clients (
    name,
    company
  )
`;

const allowedStatuses = [
  "planned",
  "in_progress",
  "completed",
  "cancelled",
];

async function requireUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;

  if (!user) {
    throw new Error("Please sign in to manage your projects.");
  }

  return user;
}

export async function getProjects() {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_projects")
    .select(projectFields)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .order("id");

  if (error) throw error;

  return data ?? [];
}

export async function getProjectById(projectId) {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_projects")
    .select(projectFields)
    .eq("owner_id", user.id)
    .eq("id", projectId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function getProjectClients() {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_clients")
    .select("id, name, company")
    .eq("owner_id", user.id)
    .is("archived_at", null)
    .order("name")
    .order("id");

  if (error) throw error;

  return data ?? [];
}

export async function createProject(values) {
  const user = await requireUser();

  const title = values.title.trim();
  const budgetText = String(values.budget).trim();
  const budget = Number(budgetText);

  if (!title) {
    throw new Error("Enter a project title.");
  }

  if (!values.client_id) {
    throw new Error("Choose a client.");
  }

  if (
    budgetText === "" ||
    !Number.isFinite(budget) ||
    budget < 0 ||
    !/^\d+(\.\d{1,3})?$/.test(budgetText)
  ) {
    throw new Error(
      "Enter a valid budget with no more than three decimal places."
    );
  }

  if (!allowedStatuses.includes(values.status)) {
    throw new Error("Choose a valid project status.");
  }

  // Check that the selected client is still available.
  const { data: client, error: clientError } = await supabase
    .from("freelancer_clients")
    .select("id")
    .eq("id", values.client_id)
    .eq("owner_id", user.id)
    .is("archived_at", null)
    .maybeSingle();

  if (clientError) throw clientError;

  if (!client) {
    throw new Error("This client is unavailable. Choose another client.");
  }

  const { data, error } = await supabase
    .from("freelancer_projects")
    .insert({
      owner_id: user.id,
      client_id: values.client_id,
      title,
      description: values.description.trim() || null,
      budget,
      currency: "KWD",
      status: values.status,
      due_date: values.due_date || null,
    })
    .select(projectFields)
    .single();

  if (error) throw error;

  return data;
}