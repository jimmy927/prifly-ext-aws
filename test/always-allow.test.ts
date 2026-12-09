import { expect, test } from "bun:test";
import { allowFor, humanAction } from "../always-allow";

test("a plain create or update offers Always allow for that one service and action", () => {
  expect(allowFor("sesv2", "CreateEmailIdentity", "POST")).toEqual({
    scope: "sesv2:createemailidentity",
    label: "create email identity (sesv2)",
  });
  expect(allowFor("s3", "CreateBucket", "PUT")).toEqual({
    scope: "s3:createbucket",
    label: "create bucket (s3)",
  });
  expect(allowFor("route53", "ChangeResourceRecordSets", "POST")?.scope).toBe(
    "route53:changeresourcerecordsets",
  );
  expect(allowFor("ec2", "StartInstances", "POST")?.scope).toBe("ec2:startinstances");
});

type Never = [string, string, string];

const NEVER: Never[] = [
  // Ends, stops or takes away.
  ["sesv2", "DeleteEmailIdentity", "DELETE"],
  ["ec2", "TerminateInstances", "POST"],
  ["ec2", "StopInstances", "POST"],
  ["ec2", "RevokeSecurityGroupIngress", "POST"],
  ["elbv2", "DeregisterTargets", "POST"],
  ["sqs", "PurgeQueue", "POST"],
  ["route53", "DisassociateVPCFromHostedZone", "POST"],
  // A REST call that goes out as DELETE, whatever its name.
  ["s3", "AbortMultipartUpload", "DELETE"],
  ["lambda", "UntagResource", "DELETE"],
  // Who may do what.
  ["s3", "PutBucketPolicy", "PUT"],
  ["s3", "PutBucketAcl", "PUT"],
  ["s3", "PutPublicAccessBlock", "PUT"],
  ["lambda", "AddPermission", "POST"],
  ["ec2", "AuthorizeSecurityGroupIngress", "POST"],
  ["sqs", "AddPermission", "POST"],
  ["ecr", "SetRepositoryPolicy", "POST"],
  // Services where every write stays per call.
  ["iam", "CreateUser", "POST"],
  ["iam", "TagRole", "POST"],
  ["sts", "AssumeRole", "POST"],
  ["kms", "CreateKey", "POST"],
  ["secretsmanager", "CreateSecret", "POST"],
  ["ssm", "PutParameter", "POST"],
  ["ssm", "SendCommand", "POST"],
  ["organizations", "CreateAccount", "POST"],
  ["sso-admin", "CreatePermissionSet", "POST"],
  ["cognito-idp", "AdminCreateUser", "POST"],
];

test.each(NEVER)("%s %s (%s) never offers Always allow", (service, action, method) => {
  expect(allowFor(service, action, method)).toBeUndefined();
});

test("the service is matched whatever its case", () => {
  expect(allowFor("IAM", "CreateUser", "POST")).toBeUndefined();
  expect(allowFor("SESv2", "CreateEmailIdentity", "POST")?.scope).toBe("sesv2:createemailidentity");
});

test("humanAction keeps upper-case runs together", () => {
  expect(humanAction("CreateBucket")).toBe("create bucket");
  expect(humanAction("DescribeDBInstances")).toBe("describe DB instances");
});
