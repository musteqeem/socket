// XADON Group Admin Pro Pack - safe wrappers over makeGroupsSocket
// Does NOT touch core - only calls existing sock.* methods

const assertJid = (jid, label = 'jid') => {
  if (!jid || typeof jid !== 'string' || !jid.includes('@g.us')) {
    throw new TypeError(label + ' must be a group JID like xxx@g.us');
  }
  return jid;
};

/** List pending join requests (membership_approval_requests) */
export async function getJoinRequests(sock, jid) {
  assertJid(jid);
  if (typeof sock.groupRequestParticipantsList !== 'function') {
    throw new Error('getJoinRequests: sock.groupRequestParticipantsList not available in this build');
  }
  return sock.groupRequestParticipantsList(jid);
}

/** Approve specific JIDs, or all if participants omitted */
export async function approveJoinRequests(sock, groupJid, participants) {
  assertJid(groupJid);
  let list = participants;
  if (!list) {
    const pending = await getJoinRequests(sock, groupJid);
    list = pending.map(p => p.jid || p).filter(Boolean);
  }
  if (!list.length) return { approved: [] };
  await sock.groupRequestParticipantsUpdate(groupJid, list, 'approve');
  return { approved: list };
}

/** Reject specific JIDs, or all if omitted */
export async function rejectJoinRequests(sock, groupJid, participants) {
  assertJid(groupJid);
  let list = participants;
  if (!list) {
    const pending = await getJoinRequests(sock, groupJid);
    list = pending.map(p => p.jid || p).filter(Boolean);
  }
  if (!list.length) return { rejected: [] };
  await sock.groupRequestParticipantsUpdate(groupJid, list, 'reject');
  return { rejected: list };
}

/** Turn join-approval (admin approval) on/off: on=true -> approval, off=true -> off */
export async function setJoinApproval(sock, groupJid, on = true) {
  assertJid(groupJid);
  return sock.groupJoinApprovalMode(groupJid, on ? 'on' : 'off');
}

/** Who can add members: allMembers=true -> all_member_add, false -> admin_add */
export async function setMemberAddMode(sock, groupJid, allMembersCanAdd = false) {
  assertJid(groupJid);
  return sock.groupMemberAddMode(groupJid, allMembersCanAdd ? 'all_member_add' : 'admin_add');
}

/** Lock group: only admins can send + only admins can edit info */
export async function lockGroup(sock, groupJid) {
  assertJid(groupJid);
  await sock.groupSettingUpdate(groupJid, 'announcement');
  await sock.groupSettingUpdate(groupJid, 'locked');
  return { locked: true };
}

/** Unlock group: everyone can send + edit */
export async function unlockGroup(sock, groupJid) {
  assertJid(groupJid);
  await sock.groupSettingUpdate(groupJid, 'not_announcement');
  await sock.groupSettingUpdate(groupJid, 'unlocked');
  return { locked: false };
}

/** Disappearing messages: hours=0 off, else 24 / 168 (7d) / 2160 (90d) */
export async function setEphemeralHours(sock, groupJid, hours = 0) {
  assertJid(groupJid);
  const map = { 0: 0, 24: 24 * 3600, 168: 7 * 24 * 3600, 2160: 90 * 24 * 3600 };
  const exp = hours in map ? map[hours] : hours ? 24 * 3600 : 0;
  await sock.groupToggleEphemeral(groupJid, exp);
  return { ephemeralExpiration: exp };
}

/** Get invite link without revoking */
export async function getGroupInviteLink(sock, groupJid) {
  assertJid(groupJid);
  const code = await sock.groupInviteCode(groupJid);
  return { code, link: 'https://chat.whatsapp.com/' + code };
}

/** Revoke + return fresh invite link */
export async function refreshInviteLink(sock, groupJid) {
  assertJid(groupJid);
  const code = await sock.groupRevokeInvite(groupJid);
  return { code, link: 'https://chat.whatsapp.com/' + code };
}

export default {
  getJoinRequests,
  approveJoinRequests,
  rejectJoinRequests,
  setJoinApproval,
  setMemberAddMode,
  lockGroup,
  unlockGroup,
  setEphemeralHours,
  getGroupInviteLink,
  refreshInviteLink
};
