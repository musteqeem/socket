# 🛡️ XADON Group Admin + Privacy Pro Pack (Stage 2)

Safe wrappers in `lib/Xadon/` - no core changes. Auto-exported from `xadon`.

## Group Admin (lib/Xadon/group-admin.js)

```javascript
import {
  getJoinRequests, approveJoinRequests, rejectJoinRequests,
  setJoinApproval, setMemberAddMode,
  lockGroup, unlockGroup, setEphemeralHours,
  getGroupInviteLink, refreshInviteLink
} from 'xadon'

// pending approvals
const pending = await getJoinRequests(sock, '123@g.us')
await approveJoinRequests(sock, '123@g.us') // all
await approveJoinRequests(sock, '123@g.us', ['2348012345678@s.whatsapp.net'])
await rejectJoinRequests(sock, '123@g.us')

// modes
await setJoinApproval(sock, '123@g.us', true)
await setMemberAddMode(sock, '123@g.us', false) // false = admins only

// lock / unlock
await lockGroup(sock, '123@g.us')
await unlockGroup(sock, '123@g.us')

// disappearing: 0 off, 24 / 168 / 2160
await setEphemeralHours(sock, '123@g.us', 24)

// invites
const { link } = await getGroupInviteLink(sock, '123@g.us')
const fresh = await refreshInviteLink(sock, '123@g.us')
```

## Privacy Pro (lib/Xadon/privacy.js)

Values: 'all' | 'contacts' | 'contact_blacklist' | 'none' (readreceipts: 'all'|'none')

```javascript
import {
  getPrivacySettings, setPrivacyBulk, enableMaxPrivacy,
  setProfileNameStatus, blockJid, unblockJid, getBlocklist
} from 'xadon'

await getPrivacySettings(sock, true)

await setPrivacyBulk(sock, {
  last: 'contacts',
  online: 'contacts',
  profile: 'contacts',
  status: 'contacts',
  readreceipts: 'none',
  groupadd: 'contacts',
  messages: 'contacts'
})

await enableMaxPrivacy(sock)
await setProfileNameStatus(sock, { name: 'XADON Premium', status: '⚡ XADON Gold' })
await blockJid(sock, '2348012345678@s.whatsapp.net')
await unblockJid(sock, '2348012345678@s.whatsapp.net')
await getBlocklist(sock)
```

Types: lib/Xadon/group-admin.d.ts, lib/Xadon/privacy.d.ts
