/**
 * Which `aws_api` writes may offer prifly's "Always allow" on their confirm
 * card (`ConfirmSpec.allow`, where `api.features` includes "confirm-allow").
 * Pure: no network, no state.
 *
 * The scope is one service and one action ("sesv2:createemailidentity"), so a
 * grant never covers more than the label says. Never offered, whatever the
 * service: a delete or anything else that ends, stops or takes away; a change
 * to who may do what (policies, permissions, grants, ACLs, security group
 * rules); a REST call that goes out as DELETE; and every call to a service
 * that holds identities, secrets, keys, money or the account itself.
 */

/** "CreateBucket" -> "create bucket"; "DBInstance" runs stay together ("describe DB instances"). */
export function humanAction(action: string): string {
  return action
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .trim()
    .split(" ")
    .map((word, i) => (i === 0 || !/^[A-Z]{2,}$/.test(word) ? word.toLowerCase() : word))
    .join(" ");
}

/** The kind of write a card may let the reader always allow: prifly's `ConfirmAllow`. */
export type Allow = { scope: string; label: string };

/** Services where every write stays per call: identities, access, secrets, keys, billing, the account. */
const NEVER_SERVICES = new Set([
  "iam",
  "sts",
  "kms",
  "secretsmanager",
  "ssm",
  "organizations",
  "account",
  "sso",
  "sso-admin",
  "sso-oidc",
  "identitystore",
  "cognito-idp",
  "cognito-identity",
  "ram",
  "lakeformation",
  "acm-pca",
  "billing",
  "budgets",
  "ce",
]);

/** Actions that end, stop or take something away. */
const NEVER_VERB =
  /^(Delete|Terminate|Remove|Revoke|Detach|Disassociate|Deregister|Disable|Purge|Destroy|Reset|Cancel|Stop|Abort|Reject|Unsubscribe)(?=[A-Z0-9]|$)/;

/** Actions that change who may do what. */
const ACCESS_WORDS = /Polic(y|ies)|Permission|Grant|Acl|Authorize|Attach|PublicAccess|Trust/;

/**
 * The "Always allow" offer for a write, or undefined when it must be confirmed
 * every time. `method` is the HTTP method the request goes out with.
 */
export function allowFor(service: string, action: string, method: string): Allow | undefined {
  const name = service.toLowerCase();
  if (NEVER_SERVICES.has(name)) return undefined;
  if (method.toUpperCase() === "DELETE") return undefined;
  if (NEVER_VERB.test(action) || ACCESS_WORDS.test(action)) return undefined;
  return { scope: `${name}:${action.toLowerCase()}`, label: `${humanAction(action)} (${name})` };
}
