import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FDFBF7] px-4 font-sans">
      <section className="w-full max-w-md space-y-4 rounded border border-[#EBE6E0] bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-serif font-semibold text-[#1E0A2D]">
          Email verification is no longer required
        </h1>
        <p className="text-sm text-[#6E645E]">
          You can sign in or continue setting up your account.
        </p>
        <Link
          href="/auth"
          className="inline-flex rounded bg-[#1E0A2D] px-5 py-3 text-xs font-semibold text-white hover:bg-[#2F1442]"
        >
          Continue to sign in
        </Link>
      </section>
    </main>
  );
}
