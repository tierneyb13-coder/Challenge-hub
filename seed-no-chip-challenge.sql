import { supabase } from './supabase';

// ── Auth ──────────────────────────────────────────────────────
export async function signInWithGoogle() {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + '/dashboard' },
  });
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function upsertProfile(user) {
  await supabase.from('profiles').upsert({
    id: user.id,
    full_name: user.user_metadata?.full_name || '',
    email: user.email,
    avatar_url: user.user_metadata?.avatar_url || '',
  }, { onConflict: 'id' });
}

// ── Groups ────────────────────────────────────────────────────
export async function getUserGroups(userId) {
  const { data, error } = await supabase
    .from('group_members')
    .select('role, groups(id, name, stake_amount, stake_type, season_year, invite_code, created_at)')
    .eq('user_id', userId);
  if (error) { console.error(error); return []; }
  return data.map(r => ({ ...r.groups, role: r.role }));
}

export async function getGroup(groupId) {
  const { data, error } = await supabase.from('groups').select('*').eq('id', groupId).single();
  if (error) { console.error(error); return null; }
  return data;
}

export async function createGroup(name, stakeAmount, stakeType, seasonYear, userId) {
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const { data, error } = await supabase.from('groups')
    .insert({ name, stake_amount: stakeAmount, stake_type: stakeType, season_year: seasonYear, invite_code: inviteCode })
    .select().single();
  if (error) { console.error(error); return null; }
  await supabase.from('group_members').insert({ group_id: data.id, user_id: userId, role: 'commissioner' });
  return data;
}

export async function joinGroupByCode(inviteCode, userId) {
  const { data: group, error } = await supabase.from('groups')
    .select('id').eq('invite_code', inviteCode.toUpperCase()).single();
  if (error || !group) return { success: false, message: 'Invalid invite code.' };
  const { error: err2 } = await supabase.from('group_members')
    .insert({ group_id: group.id, user_id: userId, role: 'member' });
  if (err2) return { success: false, message: 'You may already be in this group.' };
  return { success: true, groupId: group.id };
}

export async function removeMember(groupId, userId) {
  const { error } = await supabase.from('group_members')
    .delete().eq('group_id', groupId).eq('user_id', userId);
  return !error;
}

// ── Members ───────────────────────────────────────────────────
export async function getGroupMembers(groupId) {
  const { data, error } = await supabase
    .from('group_members')
    .select('role, user_id, profiles(id, full_name, email, avatar_url)')
    .eq('group_id', groupId);
  if (error) { console.error(error); return []; }
  return data;
}

// ── Challenges ────────────────────────────────────────────────
export async function getGroupChallenges(groupId) {
  const { data, error } = await supabase.from('challenges')
    .select('*').eq('group_id', groupId).order('start_date', { ascending: true });
  if (error) { console.error(error); return []; }
  return data;
}

export async function getActiveChallenge(groupId) {
  const { data, error } = await supabase.from('challenges')
    .select('*').eq('group_id', groupId).eq('is_active', true).single();
  if (error) return null;
  return data;
}

export async function setChallenge(groupId, title, monthName, monthNumber, startDate, endDate) {
  await supabase.from('challenges').update({ is_active: false }).eq('group_id', groupId).eq('is_active', true);
  const { data, error } = await supabase.from('challenges')
    .insert({ group_id: groupId, title, month_name: monthName, month_number: monthNumber,
              start_date: startDate, end_date: endDate, is_active: true, is_closed: false })
    .select().single();
  if (error) { console.error(error); return null; }
  return data;
}

export async function closeChallenge(challengeId) {
  const { error } = await supabase.from('challenges')
    .update({ is_active: false, is_closed: true }).eq('id', challengeId);
  return !error;
}

// ── Weekly check-ins ──────────────────────────────────────────
export async function getCheckins(challengeId) {
  const { data, error } = await supabase.from('checkins').select('*').eq('challenge_id', challengeId);
  if (error) { console.error(error); return []; }
  return data;
}

export async function submitCheckin(challengeId, userId, weekNumber, status) {
  const { error } = await supabase.from('checkins').upsert(
    { challenge_id: challengeId, user_id: userId, week_number: weekNumber, status, submitted_at: new Date().toISOString() },
    { onConflict: 'challenge_id,user_id,week_number' }
  );
  return !error;
}

// ── Daily logs ────────────────────────────────────────────────
export async function getDailyLogs(challengeId) {
  const { data, error } = await supabase.from('daily_logs').select('*').eq('challenge_id', challengeId);
  if (error) { console.error(error); return []; }
  return data;
}

export async function submitDailyLog(challengeId, userId, logDate, status) {
  const { error } = await supabase.from('daily_logs').upsert(
    { challenge_id: challengeId, user_id: userId, log_date: logDate, status, submitted_at: new Date().toISOString() },
    { onConflict: 'challenge_id,user_id,log_date' }
  );
  return !error;
}

// ── Outcomes ──────────────────────────────────────────────────
export async function getOutcomes(challengeId) {
  const { data, error } = await supabase.from('outcomes').select('*').eq('challenge_id', challengeId);
  if (error) { console.error(error); return []; }
  return data;
}

export async function setOutcome(challengeId, userId, result, amountOwed) {
  const { error } = await supabase.from('outcomes').upsert(
    { challenge_id: challengeId, user_id: userId, result, amount_owed: amountOwed, recorded_at: new Date().toISOString() },
    { onConflict: 'challenge_id,user_id' }
  );
  return !error;
}

export async function getSeasonOutcomes(groupId) {
  const { data, error } = await supabase
    .from('outcomes')
    .select('*, challenges(id, title, month_name, month_number, start_date, end_date, group_id, is_closed)')
    .eq('challenges.group_id', groupId);
  if (error) { console.error(error); return []; }
  return (data || []).filter(r => r.challenges);
}

// ── Utilities ─────────────────────────────────────────────────
export function getCurrentWeekNumber(startDate) {
  const days = Math.floor((new Date() - new Date(startDate)) / 86400000);
  return Math.min(Math.max(Math.floor(days / 7) + 1, 1), 4);
}

export function todayString() {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getInitials(name) {
  if (!name) return '??';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export const AVATAR_COLORS = [
  { bg: '#e0f2fe', color: '#0369a1' },
  { bg: '#ccfbf1', color: '#0f766e' },
  { bg: '#ede9fe', color: '#5b21b6' },
  { bg: '#fef9c3', color: '#854d0e' },
  { bg: '#fce7f3', color: '#9d174d' },
  { bg: '#dcfce7', color: '#166534' },
  { bg: '#ffedd5', color: '#9a3412' },
  { bg: '#dbeafe', color: '#1e40af' },
];
export function getAvatarColor(i) { return AVATAR_COLORS[i % AVATAR_COLORS.length]; }

// ── Email Invites ─────────────────────────────────────────────
export async function sendEmailInvite(email, groupId, groupName, inviteCode, inviterName, inviterId) {
  // Record the invite in the database
  await supabase.from('invites').upsert({
    group_id: groupId,
    invite_code: inviteCode,
    email: email.toLowerCase(),
    invited_by: inviterId,
    accepted: false,
  }, { onConflict: 'group_id,email' });

  // Send email via Edge Function
  const { error } = await supabase.functions.invoke('send-invite', {
    body: { email, groupName, inviteCode, inviterName, appUrl: window.location.origin },
  });
  if (error) {
    console.error(error);
    return { success: false, message: 'Invite saved but email failed. Share the code manually.' };
  }
  return { success: true };
}

export async function getPendingInvites(groupId) {
  const { data, error } = await supabase
    .from('invites')
    .select('*')
    .eq('group_id', groupId)
    .eq('accepted', false);
  if (error) { console.error(error); return []; }
  return data;
}

export async function acceptInviteByCode(inviteCode, userId) {
  // Mark invite as accepted
  await supabase.from('invites')
    .update({ accepted: true, accepted_at: new Date().toISOString() })
    .eq('invite_code', inviteCode.toUpperCase());
  // joinGroupByCode handles the actual membership
  return joinGroupByCode(inviteCode, userId);
}
