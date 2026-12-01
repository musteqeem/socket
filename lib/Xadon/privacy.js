// XADON Privacy Pro Pack - safe wrappers over makeChatsSocket privacy API
// Values: 'all' | 'contacts' | 'contact_blacklist' | 'none' (readreceipts: 'all'|'none')

const VALID = ['all', 'contacts', 'contact_blacklist', 'none'];

const assertPrivacy = (value, label) => {
  if (!VALID.includes(value)) {
    throw new TypeError(label + ' must be one of ' + VALID.join(', ') + ' (got ' + value + ')');
  }
  return value;
};

/** Fetch current privacy settings */
export async function getPrivacySettings(sock, force = false) {
  if (typeof sock.fetchPrivacySettings !== 'function') {
    throw new Error('getPrivacySettings: not available in this build');
  }
  return sock.fetchPrivacySettings(force);
}

/** Bulk update privacy in one call - only touches keys you pass */
export async function setPrivacyBulk(sock, opts = {}) {
  const out = {};
  if (opts.last !== undefined) {
    assertPrivacy(opts.last, 'last');
    await sock.updateLastSeenPrivacy(opts.last);
    out.last = opts.last;
  }
  if (opts.online !== undefined) {
    assertPrivacy(opts.online, 'online');
    await sock.updateOnlinePrivacy(opts.online);
    out.online = opts.online;
  }
  if (opts.profile !== undefined) {
    assertPrivacy(opts.profile, 'profile');
    await sock.updateProfilePicturePrivacy(opts.profile);
    out.profile = opts.profile;
  }
  if (opts.status !== undefined) {
    assertPrivacy(opts.status, 'status');
    await sock.updateStatusPrivacy(opts.status);
    out.status = opts.status;
  }
  if (opts.readreceipts !== undefined) {
    if (!['all', 'none'].includes(opts.readreceipts)) throw new TypeError('readreceipts must be all|none');
    await sock.updateReadReceiptsPrivacy(opts.readreceipts);
    out.readreceipts = opts.readreceipts;
  }
  if (opts.groupadd !== undefined) {
    assertPrivacy(opts.groupadd, 'groupadd');
    await sock.updateGroupsAddPrivacy(opts.groupadd);
    out.groupadd = opts.groupadd;
  }
  if (opts.messages !== undefined) {
    assertPrivacy(opts.messages, 'messages');
    await sock.updateMessagesPrivacy(opts.messages);
    out.messages = opts.messages;
  }
  if (opts.calladd !== undefined) {
    assertPrivacy(opts.calladd, 'calladd');
    await sock.updateCallPrivacy(opts.calladd);
    out.calladd = opts.calladd;
  }
  return out;
}

/** Max-privacy preset (contacts-only + no receipts) */
export async function enableMaxPrivacy(sock) {
  return setPrivacyBulk(sock, {
    last: 'contacts',
    online: 'contacts',
    profile: 'contacts',
    status: 'contacts',
    readreceipts: 'none',
    groupadd: 'contacts',
    messages: 'contacts'
  });
}

/** Update name + status text together */
export async function setProfileNameStatus(sock, { name, status } = {}) {
  const out = {};
  if (name !== undefined) {
    if (!name || typeof name !== 'string') throw new TypeError('name must be non-empty string');
    await sock.updateProfileName(String(name).slice(0, 25));
    out.name = name;
  }
  if (status !== undefined) {
    await sock.updateProfileStatus(String(status).slice(0, 139));
    out.status = status;
  }
  return out;
}

/** Block / unblock + list */
export async function blockJid(sock, jid) {
  if (!jid || typeof jid !== 'string') throw new TypeError('jid required');
  return sock.updateBlockStatus(jid, 'block');
}

export async function unblockJid(sock, jid) {
  if (!jid || typeof jid !== 'string') throw new TypeError('jid required');
  return sock.updateBlockStatus(jid, 'unblock');
}

export async function getBlocklist(sock) {
  return sock.fetchBlocklist();
}

export default {
  getPrivacySettings,
  setPrivacyBulk,
  enableMaxPrivacy,
  setProfileNameStatus,
  blockJid,
  unblockJid,
  getBlocklist
};
