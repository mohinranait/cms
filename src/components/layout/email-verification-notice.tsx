import { Suspense } from "react";
import { getCurrentUser } from "@/features/auth/server/session";
import { VerifyEmailBanner } from "@/features/auth/components/verify-email-banner";

async function Notice() {
  const user = await getCurrentUser();
  if (!user || user.emailVerified) return null;
  return <VerifyEmailBanner email={user.email} />;
}

/** Verification reminder for signed-in users with an unverified email. */
export function EmailVerificationNotice() {
  return (
    <Suspense fallback={null}>
      <Notice />
    </Suspense>
  );
}
