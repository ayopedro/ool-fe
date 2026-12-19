/** AWS region names such as eu-west-2 or us-east-1. Mirrors the API. */
export const AWS_REGION = /^[a-z]{2}(-[a-z]+)+-\d$/;

/** The access key ID of an IAM user, such as AKIA…. Mirrors the API. */
export const AWS_ACCESS_KEY_ID = /^[A-Z0-9]{16,128}$/;

/** Regions where Amazon SES sends email, nearest first for a UK church. */
export const SES_REGIONS = [
  { value: 'eu-west-2', label: 'Europe (London)' },
  { value: 'eu-west-1', label: 'Europe (Ireland)' },
  { value: 'eu-central-1', label: 'Europe (Frankfurt)' },
  { value: 'us-east-1', label: 'US East (N. Virginia)' },
  { value: 'us-west-2', label: 'US West (Oregon)' },
];

/** What the API takes for SES: the region, and keys only when they're being replaced. */
export function sesPayload(values: {
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}) {
  return {
    region: values.region.trim(),
    ...(values.accessKeyId.trim() ? { accessKeyId: values.accessKeyId.trim() } : {}),
    ...(values.secretAccessKey.trim() ? { secretAccessKey: values.secretAccessKey.trim() } : {}),
  };
}
