import { supabase } from "../../lib/Supabase.js";

// Read every matching row rather than assuming the API returns them all.
async function getAllRows(buildQuery) {
  const pageSize = 500;
  const rows = [];

  for (let start = 0; ; start += pageSize) {
    const { data, error } = await buildQuery().range(
      start,
      start + pageSize - 1
    );

    if (error) throw error;

    rows.push(...data);

    if (data.length < pageSize) return rows;
  }
}

function formatDateForQuery(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// KWD has three decimal places.
// Sum integer fils to avoid accumulating decimal rounding errors.
function toFils(value) {
  return Math.round(Number(value) * 1000);
}

export async function getDashboardData() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("Please sign in.");

  const now = new Date();
  const monthStart = formatDateForQuery(
    new Date(now.getFullYear(), now.getMonth(), 1)
  );
  const nextMonthStart = formatDateForQuery(
    new Date(now.getFullYear(), now.getMonth() + 1, 1)
  );

  const [
    invoices,
    payments,
    projectCountResult,
    recentProjectsResult,
  ] = await Promise.all([
    getAllRows(() =>
      supabase
        .from("freelancer_invoice_summary")
        .select(
          "id, invoice_number, bill_to_name, due_date, balance_due, display_status"
        )
        .eq("owner_id", user.id)
        .eq("status", "issued")
        .order("id")
    ),

    getAllRows(() =>
      supabase
        .from("freelancer_payments")
        .select("id, amount")
        .eq("owner_id", user.id)
        .gte("payment_date", monthStart)
        .lt("payment_date", nextMonthStart)
        .order("id")
    ),

    supabase
      .from("freelancer_projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("status", "in_progress"),

    supabase
      .from("freelancer_projects")
      .select(`
        id,
        title,
        status,
        due_date,
        created_at,
        client:freelancer_clients(name, company)
      `)
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(5),
  ]);

  if (projectCountResult.error) throw projectCountResult.error;
  if (recentProjectsResult.error) throw recentProjectsResult.error;

  const outstandingInvoices = invoices
    .filter((invoice) => toFils(invoice.balance_due) > 0)
    .sort(
      (a, b) =>
        a.due_date.localeCompare(b.due_date) ||
        a.invoice_number.localeCompare(b.invoice_number)
    );

  return {
    monthlyPayments:
      payments.reduce((sum, payment) => sum + toFils(payment.amount), 0) /
      1000,

    activeProjects: projectCountResult.count ?? 0,

    outstandingBalance:
      outstandingInvoices.reduce(
        (sum, invoice) => sum + toFils(invoice.balance_due),
        0
      ) / 1000,

    overdueCount: outstandingInvoices.filter(
      (invoice) => invoice.display_status === "overdue"
    ).length,

    outstandingInvoices: outstandingInvoices.slice(0, 5),

    recentProjects: recentProjectsResult.data ?? [],
  };
}