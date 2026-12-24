export async function saveSupabaseProfile(supabase, about) {
  const result = await supabase.from('profile_settings').upsert({
    id: 'owner',
    profile: about,
    updated_at: new Date().toISOString(),
  });
  if (result.error) throw result.error;
}
