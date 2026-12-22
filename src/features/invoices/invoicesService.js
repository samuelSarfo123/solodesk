import { supabase } from "../../lib/Supabase.js";
import { validateDraft } from "./invoicesUtils";
async function requireUser() {
  const {
    data: {
      user
    },
    error
  } = await supabase.auth.getUser();
  if (error) throw error;
  if (!user) throw new Error("Please sign in to manage invoices.");
  return user;
}

// Explicit pages avoid silently stopping at Supabase's default row limit.
async function readAll(buildQuery) {
  const records = [];
  const size = 100;
  for (let start = 0;; start += size) {
    const {
      data,
      error
    } = await buildQuery().range(start, start + size - 1);
    if (error) throw error;
    records.push(...(data ?? []));
    if (!data || data.length < size) return records;
  }
}
export async function getInvoices() {
  const user = await requireUser();
  return readAll(() => supabase.from("freelancer_invoice_summary").select("id, invoice_number, bill_to_name, issue_date, due_date, status, display_status, total, amount_paid, balance_due").eq("owner_id", user.id).order("created_at", {
    ascending: false
  }).order("id"));
}
export async function getInvoiceById(invoiceId) {
  const user = await requireUser();
  const {
    data: invoice,
    error
  } = await supabase.from("freelancer_invoice_summary").select("*").eq("owner_id", user.id).eq("id", invoiceId).maybeSingle();
  if (error) throw error;
  if (!invoice) return null;
  const items = await readAll(() => supabase.from("freelancer_invoice_items").select("id, description, quantity, unit_price, line_total, sort_order").eq("owner_id", user.id).eq("invoice_id", invoiceId).order("sort_order").order("id"));
  return {
    ...invoice,
    items
  };
}
export async function getInvoiceOptions() {
  const user = await requireUser();
  const [clients, projects, profileResult] = await Promise.all([readAll(() => supabase.from("freelancer_clients").select("id, name, company, address").eq("owner_id", user.id).is("archived_at", null).order("name").order("id")), readAll(() => supabase.from("freelancer_projects").select("id, client_id, title").eq("owner_id", user.id).order("title").order("id")), supabase.from("freelancer_profiles").select("business_name, address").eq("id", user.id).single()]);
  if (profileResult.error) throw profileResult.error;
  return {
    clients,
    projects,
    profile: profileResult.data
  };
}
export async function saveInvoiceDraft(values, invoiceId = null) {
  await requireUser();
  validateDraft(values);
  // Save invoice + items together in the database transaction.
  const {
    data,
    error
  } = await supabase.rpc("freelancer_save_draft", {
    p_client_id: values.client_id,
    p_project_id: values.project_id || null,
    p_invoice_number: values.invoice_number.trim(),
    p_issue_date: values.issue_date,
    p_due_date: values.due_date,
    p_items: values.items.map(item => ({
      description: item.description.trim(),
      quantity: String(item.quantity),
      unit_price: String(item.unit_price)
    })),
    p_notes: values.notes.trim() || null,
    p_invoice_id: invoiceId
  });
  if (error?.code === "23505") throw new Error("This invoice number is already in use. Choose another number.");
  if (error) throw error;
  return data;
}
export async function issueInvoice(invoiceId) {
  await requireUser();
  const {
    error
  } = await supabase.rpc("freelancer_issue_invoice", {
    p_invoice_id: invoiceId
  });
  if (error) throw error;
}
