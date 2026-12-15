import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ThermalPrintButton } from "@/components/thermal-print-button";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * 80mm service tag: printed on the receipt printer and stuck on the faulty
 * item, so anyone in the workshop can see whose it is and what's wrong.
 */
export default async function PrintServiceTagPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ auto?: string }>;
}) {
  const { id } = await params;
  const { auto } = await searchParams;
  const [job, settings] = await Promise.all([
    prisma.serviceJob.findUnique({
      where: { id },
      include: { customer: { select: { name: true, phone: true } } },
    }),
    getSettings(),
  ]);
  if (!job) notFound();

  const businessName = settings?.businessName ?? "Madagama Pvt Ltd";
  const shopPhone = settings?.phone ?? "";
  const customerName = job.customer?.name ?? job.contactName ?? "Walk-in";
  const customerPhone = job.customer?.phone ?? job.contactPhone ?? "";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/services/${job.id}`}
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to service job
          </Link>
          <h1 className="text-lg font-bold">Service tag {job.jobNumber}</h1>
          <p className="text-xs text-muted">80mm tag to stick on the item</p>
        </div>
        <ThermalPrintButton label="Print tag" autoPrint={auto === "1"} />
      </div>

      <article className="print-area print-thermal relative mx-auto w-[302px] overflow-hidden bg-white px-3 py-4 font-sans text-[14px] font-normal leading-[1.3] text-black shadow-sm">
        <header className="text-center">
          <p className="text-[15px] font-semibold uppercase leading-tight">{businessName}</p>
          {shopPhone && <p className="text-[12px]">Tel: {shopPhone}</p>}
        </header>
        <div className="my-2 border-t border-dashed border-black" />

        <p className="text-center text-[13px] font-bold tracking-widest">SERVICE TAG</p>
        <p className="text-center font-mono text-[26px] font-black leading-tight">{job.jobNumber}</p>
        <p className="text-center text-[12px]">Received {formatDateTime(job.createdAt)}</p>
        {job.underWarranty && (
          <p className="mx-auto mt-1.5 w-fit border-2 border-black px-2 text-[13px] font-bold">
            UNDER WARRANTY
          </p>
        )}
        <div className="my-2 border-t border-dashed border-black" />

        <dl className="space-y-1.5">
          <div>
            <dt className="text-[12px]">CUSTOMER</dt>
            <dd className="break-words text-[16px] font-bold">{customerName}</dd>
          </div>
          {customerPhone && (
            <div>
              <dt className="text-[12px]">MOBILE</dt>
              <dd className="font-mono text-[18px] font-bold tracking-wide">{customerPhone}</dd>
            </div>
          )}
        </dl>
        <div className="my-2 border-t border-dashed border-black" />

        <dl className="space-y-1.5">
          <div>
            <dt className="text-[12px]">ITEM</dt>
            <dd className="break-words font-semibold">{job.itemName}</dd>
          </div>
          {job.brand && (
            <div>
              <dt className="text-[12px]">BRAND / MODEL</dt>
              <dd className="break-words font-semibold">{job.brand}</dd>
            </div>
          )}
          {job.serialNumber && (
            <div>
              <dt className="text-[12px]">SERIAL NO</dt>
              <dd className="break-all font-mono font-semibold">{job.serialNumber}</dd>
            </div>
          )}
        </dl>
        <div className="my-2 border-t border-dashed border-black" />

        <p className="text-[12px]">PROBLEM</p>
        <p className="whitespace-pre-wrap break-words text-[15px] font-semibold">{job.issue}</p>
        <div className="my-2 border-t border-dashed border-black" />

        <p className="text-center text-[11px]">Quote {job.jobNumber} when collecting</p>
      </article>
    </div>
  );
}
