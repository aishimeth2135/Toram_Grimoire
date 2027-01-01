// FNV-1a 128 over canonical ASCII. Used only for offline matching of pre-v2 saves.
// Keep the implementation identical in the publisher and the public reader.
export function legacySaveKey(uid: string): string {
  if (typeof uid !== 'string') {
    return ''
  }
  let value = 0x6c62272e07bb014262b821756295c58dn
  for (const char of uid.toLowerCase()) {
    value = BigInt.asUintN(128, (value ^ BigInt(char.charCodeAt(0))) * 0x1000000000000000000013bn)
  }
  return value.toString(16).padStart(32, '0')
}

export interface SavedIdentity {
  id: string | number
  uid?: string
  legacyKey?: string
}

export function migrateMissingIdentity<T extends SavedIdentity>(data: T) {
  const { uid, ...saved } = data
  return uid === undefined ? saved : { ...saved, legacyKey: legacySaveKey(uid) }
}

export function parsePublicIdentity(row: Record<string, unknown>, version: 1 | 2) {
  if (
    version === 1 &&
    typeof row.uid === 'string' &&
    /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/.test(row.uid)
  ) {
    return { publicId: undefined, legacyKey: legacySaveKey(row.uid), code: row.id }
  }
  if (
    version !== 2 ||
    'uid' in row ||
    typeof row.id !== 'number' ||
    !Number.isSafeInteger(row.id) ||
    row.id <= 0 ||
    typeof row.legacyKey !== 'string' ||
    !/^[a-f\d]{32}$/.test(row.legacyKey)
  ) {
    throw new Error('Invalid public item identity')
  }
  return { publicId: row.id, legacyKey: row.legacyKey, code: row.code }
}
