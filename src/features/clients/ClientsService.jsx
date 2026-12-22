import { supabase } from "../../lib/Supabase.js";

async function requireUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;

  if (!user) {
    throw new Error("Please sign in to access your clients.");
  }

  return user;
}

function clientFields(values) {
  const name = values.name?.trim();

  if (!name) {
    throw new Error("Client name is required.");
  }

  return {
    name,
    company: values.company?.trim() || null,
    email: values.email?.trim() || null,
    phone: values.phone?.trim() || null,
    address: values.address?.trim() || null,
    notes: values.notes?.trim() || null,
  };
}

export async function getClients() {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_clients")
    .select("*")
    .eq("owner_id", user.id)
    .is("archived_at", null)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

export async function getClientById(clientId) {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_clients")
    .select("*")
    .eq("id", clientId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function createClient(values) {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_clients")
    .insert({
      ...clientFields(values),
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function updateClient(clientId, values) {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_clients")
    .update(clientFields(values))
    .eq("id", clientId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) throw error;

  return data;
}