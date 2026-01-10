import { PageHeader } from "@/app/components/Layout";

export default function ErrorPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      <div className="container mx-auto px-4 py-8 flex items-center justify-center">
        <div className="card w-full max-w-lg bg-base-100 shadow-2xl border border-base-300">
          <PageHeader title="Sorry, something went wrong" />
          <div className="flex flex-col items-center justify-center gap-6 px-6 py-12">
            <img src="/assets/spinning-coin.gif" alt="spinning coin" className="size-16" />
          </div>
        </div>
      </div>
    </div>
  );
}