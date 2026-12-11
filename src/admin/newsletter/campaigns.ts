export type CampaignRecord = {
  documentId: string;
  revision: string;
  requestId: string;
  campaignId?: string;
  retryRequestId?: string;
};

function prefix(userId: string) {
  return `ool-newsletter-campaign:${encodeURIComponent(userId)}:`;
}

export function saveCampaign(userId: string, record: CampaignRecord) {
  localStorage.setItem(prefix(userId) + record.requestId, JSON.stringify(record));
}

export function removeCampaign(userId: string, requestId: string) {
  localStorage.removeItem(prefix(userId) + requestId);
}

export function readCampaigns(userId: string): CampaignRecord[] {
  const records: CampaignRecord[] = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key?.startsWith(prefix(userId))) continue;
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== 'object' ||
      !('documentId' in value) ||
      typeof value.documentId !== 'string' ||
      !value.documentId ||
      !('revision' in value) ||
      typeof value.revision !== 'string' ||
      !value.revision ||
      !('requestId' in value) ||
      typeof value.requestId !== 'string' ||
      !value.requestId ||
      ('campaignId' in value &&
        (typeof value.campaignId !== 'string' || value.campaignId !== value.requestId)) ||
      ('retryRequestId' in value &&
        (typeof value.retryRequestId !== 'string' || !value.retryRequestId)) ||
      key !== prefix(userId) + value.requestId
    ) {
      throw new Error(
        'Saved newsletter campaign data is invalid. Do not send again until delivery is checked.',
      );
    }
    records.push({
      documentId: value.documentId,
      revision: value.revision,
      requestId: value.requestId,
      ...('campaignId' in value && typeof value.campaignId === 'string'
        ? { campaignId: value.campaignId }
        : {}),
      ...('retryRequestId' in value && typeof value.retryRequestId === 'string'
        ? { retryRequestId: value.retryRequestId }
        : {}),
    });
  }
  return records;
}
