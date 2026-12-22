import { supabase } from "../../lib/Supabase.js";

const profileFields = `
  id,
  business_name,
  contact_email,
  phone,
  address,
  currency,
  updated_at
`;

async function requireUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;

  if (!user) {
    throw new Error("Please sign in to manage your settings.");
  }

  return user;
}

export async function getBusinessProfile() {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("freelancer_profiles")
    .select(profileFields)
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function updateBusinessProfile(values) {
  const user = await requireUser();

  const businessName = values.business_name.trim();

  if (!businessName) {
    throw new Error("Enter your business name.");
  }

  const { data, error } = await supabase
    .from("freelancer_profiles")
    .update({
      business_name: businessName,
      contact_email: values.contact_email.trim() || null,
      phone: values.phone.trim() || null,
      address: values.address.trim() || null,
    })
    .eq("id", user.id)
    .select(profileFields)
    .single();

  if (error) throw error;

  return data;
}