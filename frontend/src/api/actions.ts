"use server";

import { redirect } from "next/navigation";
import { clearSessionCookie, setSessionCookie } from "@/lib/session";
import type {
  ActionResult,
  ApiDetail,
  ApiInput,
  AuthFormState,
  Invite,
  InviteInput,
  ManagedUser,
  Role,
  ValidationIssue,
} from "@/lib/types";
import { ApiError } from "./ApiError";
import { ApisAPI } from "./services/ApisAPI";
import { AuthAPI } from "./services/AuthAPI";
import { InvitesAPI } from "./services/InvitesAPI";
import { UsersAPI } from "./services/UsersAPI";

/*
 * Server Actions: the browser's only way to reach the backend. Each runs on this server, where the
 * axios interceptor adds the visitor's session token, so the backend decides what they may do.
 */

async function run<Data>(
  call: () => Promise<Data>,
): Promise<ActionResult<Data>> {
  try {
    return { ok: true, data: await call() };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {
      ok: false,
      error: {
        status: error.status,
        message: error.message,
        issues: error.issues,
      },
    };
  }
}

export async function createApi(
  input: ApiInput,
): Promise<ActionResult<ApiDetail>> {
  return run(() => ApisAPI.create(input));
}

export async function updateApi(
  id: string,
  input: ApiInput,
): Promise<ActionResult<ApiDetail>> {
  return run(() => ApisAPI.update(id, input));
}

export async function deleteApi(id: string): Promise<ActionResult<null>> {
  return run(async () => {
    await ApisAPI.remove(id);
    return null;
  });
}

/* Signing in and out. These take FormData so the forms work through useActionState. */

const FIELD_LABELS: Record<string, string> = {
  email: "Email",
  password: "Password",
  code: "Invite code",
};

/** Backend messages name fields ("password must…"); say them the way the form labels them. */
function describeFailure(error: { status: number; message: string; issues: ValidationIssue[] }) {
  if (error.status !== 400 || error.issues.length === 0) return error.message;
  return error.issues
    .map(({ path, message }) => (FIELD_LABELS[path] ? message.replace(path, FIELD_LABELS[path]) : message))
    .join(". ");
}

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "");

export async function signIn(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = field(formData, "email").trim();
  const password = field(formData, "password");
  if (!email || !password) return { email, error: "Enter your email and password." };

  const result = await run(() => AuthAPI.login({ email, password }));
  if (!result.ok) return { email, error: describeFailure(result.error) };
  await setSessionCookie(result.data.token);
  redirect("/apis");
}

export async function signUp(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = field(formData, "email").trim();
  const code = field(formData, "code").trim();
  const password = field(formData, "password");
  if (!email || !password || !code) {
    return { email, code, error: "Enter your email, invite code and a password." };
  }

  const result = await run(() => AuthAPI.register({ email, password, code }));
  if (!result.ok) return { email, code, error: describeFailure(result.error) };
  await setSessionCookie(result.data.token);
  redirect("/apis");
}

/** Tokens are stateless, so signing out is just forgetting this one. */
export async function signOut(): Promise<void> {
  await clearSessionCookie();
  redirect("/apis");
}

/* Admin: invites and users. */

export async function createInvite(
  input: InviteInput,
): Promise<ActionResult<Invite>> {
  return run(() => InvitesAPI.create(input));
}

export async function revokeInvite(id: string): Promise<ActionResult<null>> {
  return run(async () => {
    await InvitesAPI.revoke(id);
    return null;
  });
}

export async function updateUserRole(
  id: string,
  role: Role,
): Promise<ActionResult<ManagedUser>> {
  return run(() => UsersAPI.updateRole(id, role));
}

export async function deleteUser(id: string): Promise<ActionResult<null>> {
  return run(async () => {
    await UsersAPI.remove(id);
    return null;
  });
}
