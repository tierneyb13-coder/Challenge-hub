import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getUserGroups, getActiveChallenge, createGroup, joinGroupByCode, signOut } from '../lib/db';
import { getInitials } from '../lib/db';
import { Topbar, Spinner, Modal, Input, Select, Button, SectionLabel, Pill, EmptyState, Toast } from '../components/UI';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups]       = useState([]);
  const [groupMeta, setGroupMeta] = useState({});
  const [busy, setBusy]           = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen]     = useState(false);
  const [toast, setToast]           = useState({ visible: false, message: '', type: '' });

  // Create form state
  const [newName, setNewName]   = useState('');
  const [newYear, setNewYear]   = useState('2026');
  const [newType, setNewType]   = useState('monthly');
  const [newStake, setNewStake] = useState('50');
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    if (!loading && !user) navigate('/');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) loadGroups();
  }, [user]);

  async function loadGroups() {
    setBusy(true);
    const gs = await getUserGroups(user.id);
    setGroups(gs);
    // Load active challenge for each group
    const meta = {};
    await Promise.all(gs.map(async g => {
      const ch = await getActiveChallenge(g.id);
      meta[g.id] = ch;
    }));
    setGroupMeta(meta);
    setBusy(false);
  }

  function showToast(message, type) {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500);
  }

  async function handleCreate() {
    if (!newName.trim()) { showToast('Enter a group name', 'red'); return; }
    const g = await createGroup(newName.trim(), newStake, newType, newYear, user.id);
    if (g) {
      showToast('Group created! Share the invite code with your crew.', 'green');
      setCreateOpen(false);
      setNewName('');
      loadGroups();
    } else showToast('Something went wrong', 'red');
  }

  async function handleJoin() {
    if (!joinCode.trim()) { showToast('Enter an invite code', 'red'); return; }
    const result = await joinGroupByCode(joinCode.trim(), user.id);
    if (result.success) {
      showToast('Joined!', 'green');
      setJoinOpen(false);
      navigate('/group/' + result.groupId);
    } else showToast(result.message, 'red');
  }

  const userName = user?.user_metadata?.full_name || user?.email || '';

  return (
    <div className="max-w-md mx-auto min-h-screen bg-sky-50">
      <Topbar
        title="🏆 Challenge Hub"
        subtitle={`Hey, ${userName.split(' ')[0] || 'there'}!`}
        userInitials={getInitials(userName)}
        onSignOut={signOut}
      />

      {busy ? <Spinner /> : (
        <>
          {groups.length === 0 ? (
            <EmptyState icon="🏁" title="No groups yet" description="Create a group or join one with an invite code from your commissioner." />
          ) : (
            <>
              <SectionLabel>Your groups</SectionLabel>
              <div className="px-3 flex flex-col gap-2">
                {groups.map(g => (
                  <button key={g.id} onClick={() => navigate('/group/' + g.id)}
                    className="bg-white border border-sky-100 rounded-xl p-4 text-left hover:shadow-md transition-shadow active:scale-[0.99]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-800">{g.name}</span>
                      <Pill color="blue">{g.season_year}</Pill>
                    </div>
                    <div className="text-xs text-slate-500 mb-3">
                      {g.stake_type === 'daily' ? `$${g.stake_amount}/day` : `$${g.stake_amount}/month`}
                      {' · '}
                      {g.role === 'commissioner' ? '⭐ Commissioner' : 'Member'}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        📋 {groupMeta[g.id] ? groupMeta[g.id].title : 'No active challenge'}
                      </span>
                      <span className="text-slate-400">→</span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="px-3 mt-4 flex flex-col gap-2">
            <Button variant="primary" fullWidth onClick={() => setCreateOpen(true)}>+ Create new group</Button>
            <Button variant="outline" fullWidth onClick={() => setJoinOpen(true)}>🔗 Join with invite code</Button>
          </div>
        </>
      )}

      {/* Create Group Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a group">
        <Input label="Group name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. No Chip Challenge" />
        <Input label="Season year" type="number" value={newYear} onChange={e => setNewYear(e.target.value)} />
        <Select label="Challenge type" value={newType} onChange={e => { setNewType(e.target.value); setNewStake(e.target.value === 'daily' ? '5' : '50'); }}>
          <option value="monthly">Monthly (pass/fail per month)</option>
          <option value="daily">Daily ($X per missed day)</option>
        </Select>
        <Input label={newType === 'daily' ? 'Stake per missed day ($)' : 'Stake per failed month ($)'}
          type="number" value={newStake} onChange={e => setNewStake(e.target.value)} />
        <Button variant="primary" fullWidth onClick={handleCreate}>Create group</Button>
      </Modal>

      {/* Join Group Modal */}
      <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title="Join a group">
        <p className="text-sm text-slate-500 mb-3 leading-relaxed">Ask your commissioner for the 6-letter invite code.</p>
        <Input label="Invite code" value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
          placeholder="e.g. AB12CD" maxLength={6}
          style={{ textTransform: 'uppercase', fontSize: 18, letterSpacing: 4, textAlign: 'center' }} />
        <Button variant="primary" fullWidth onClick={handleJoin}>Join group</Button>
      </Modal>

      <Toast {...toast} />
    </div>
  );
}
