import { supabase } from "../../lib/Supabase.js";
import { toThousandths, todayISO } from "./invoicesUtils";
async function requireUser() {
  const {
    data: {
      user
    },
    error
  } = await supabase.auth.getUser();
  if (error) throw error;
  if (!user) throw new Error("Please sign in to manage payments.");
  return user;
}
export async function getPaymentHistory(invoiceId) {
  const user = await requireUser();
  const payments = [];
  const size = 100;
  for (let start = 0;; start += size) {
    const {
      data,
      error
    } = await supabase.from("freelancer_payments").select("id, amount, payment_date, reference, notes").eq("owner_id", user.id).eq("invoice_id", invoiceId).order("payment_date", {
      ascending: false
    }).order("id").range(start, start + size - 1);
    if (error) throw error;
    payments.push(...(data ?? []));
    if (!data || data.length < size) return payments;
  }
}
export async function recordPayment(invoice, values) {
  await requireUser();
  const amount = toThousandths(values.amount);
  if (invoice.status !== "issued") throw new Error("Payments require an issued invoice.");
  if (amount <= 0n || amount > toThousandths(invoice.balance_due) || amount > 999999999999n) {
    throw new Error("Enter a payment greater than zero and no more than the remaining balance.");
  }
  if (!values.payment_date || values.payment_date < invoice.issue_date || values.payment_date > todayISO()) {
    throw new Error("Choose a payment date between the invoice issue date and today.");
  }
  if (!values.reference.trim()) throw new Error("Enter a unique payment reference.");
  // Database checks the latest balance again while holding an invoice lock.
  const {
    data,
    error
  } = await supabase.rpc("freelancer_record_payment", {
    p_invoice_id: invoice.id,
    p_amount: String(values.amount),
    p_payment_date: values.payment_date,
    p_reference: values.reference.trim()
  });
  if (error?.code === "23505") throw new Error("This payment reference already exists. Refresh the payment history before recording it again.");
  if (error) throw error;
  return data;
}
