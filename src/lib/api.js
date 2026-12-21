import { supabase } from './supabase'
import { slugify } from './utils'

const must = ({ data, error }) => {
  if (error) throw new Error(error.message || 'Request failed')
  return data
}

// ---------------------------------------------------------------------------
// PUBLIC (what visitors see) - everything below is filtered by RLS as well
// ---------------------------------------------------------------------------
export async function fetchPublicData() {
  const [profile, settings, socials, services, skills, categories, projects] = await Promise.all([
    supabase.from('profiles').select('*').eq('role', 'admin').order('created_at').limit(1).maybeSingle(),
    supabase.from('website_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('social_links').select('*').eq('is_visible', true).order('sort_order'),
    supabase.from('services').select('*').eq('is_visible', true).order('sort_order'),
    supabase.from('skills').select('*').order('sort_order'),
    supabase.from('project_categories').select('*').order('sort_order'),
    supabase
      .from('projects')
      .select('*, category:project_categories(id,name,slug)')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .order('project_date', { ascending: false, nullsFirst: false }),
  ])
  return {
    profile: must(profile),
    settings: must(settings),
    socials: must(socials) || [],
    services: must(services) || [],
    skills: must(skills) || [],
    categories: must(categories) || [],
    projects: must(projects) || [],
  }
}

export async function sendContactMessage({ name, email, subject, message }) {
  // No .select() on purpose: visitors are allowed to INSERT but never to read messages back.
  const { error } = await supabase.from('contact_messages').insert({
    name: name.trim(),
    email: email.trim(),
    subject: (subject || '').trim(),
    message: message.trim(),
  })
  if (error) throw new Error(error.message || 'Could not send message')
}

// ---------------------------------------------------------------------------
// ADMIN helpers (RLS rejects all of these unless signed in as admin)
// ---------------------------------------------------------------------------
export async function listRows(table, { order = 'sort_order', ascending = true, select = '*' } = {}) {
  return must(await supabase.from(table).select(select).order(order, { ascending })) || []
}

export async function insertRow(table, row) {
  return must(await supabase.from(table).insert(row).select().single())
}

export async function updateRow(table, id, patch) {
  return must(await supabase.from(table).update(patch).eq('id', id).select().single())
}

export async function deleteRow(table, id) {
  must(await supabase.from(table).delete().eq('id', id))
}

/** Persist a new order: writes sort_order = index * 10 for every row whose position changed. */
export async function saveOrder(table, orderedRows) {
  const changes = orderedRows
    .map((row, i) => ({ row, sort_order: i * 10 }))
    .filter(({ row, sort_order }) => row.sort_order !== sort_order)
  await Promise.all(
    changes.map(({ row, sort_order }) =>
      supabase.from(table).update({ sort_order }).eq('id', row.id).then(must),
    ),
  )
  return orderedRows.map((row, i) => ({ ...row, sort_order: i * 10 }))
}

export async function nextSortOrder(table, { atTop = false } = {}) {
  const { data } = await supabase
    .from(table)
    .select('sort_order')
    .order('sort_order', { ascending: atTop })
    .limit(1)
  const current = data?.[0]?.sort_order
  if (current === undefined || current === null) return 0
  return atTop ? current - 10 : current + 10
}

export async function uniqueProjectSlug(title, excludeId = null) {
  const base = slugify(title)
  let candidate = base
  for (let i = 0; i < 8; i++) {
    let q = supabase.from('projects').select('id').eq('slug', candidate).limit(1)
    if (excludeId) q = q.neq('id', excludeId)
    const { data } = await q
    if (!data?.length) return candidate
    candidate = `${base}-${Math.random().toString(36).slice(2, 6)}`
  }
  return `${base}-${Date.now().toString(36)}`
}

export async function getProject(id) {
  return must(await supabase.from('projects').select('*').eq('id', id).maybeSingle())
}

export async function getAdminProfile(userId) {
  return must(await supabase.from('profiles').select('*').eq('id', userId).maybeSingle())
}

export async function getSettings() {
  return must(await supabase.from('website_settings').select('*').eq('id', 1).maybeSingle())
}

export async function saveSettings(patch) {
  return must(await supabase.from('website_settings').upsert({ id: 1, ...patch }).select().single())
}

export async function countUnreadMessages() {
  const { count, error } = await supabase
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('is_read', false)
  if (error) return 0
  return count || 0
}
