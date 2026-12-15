"use client";

import { useEffect, useRef } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { printThermalReceipt } from "@/components/invoice-print-controls";

/**
 * Print the page's `.print-thermal` element on the 80mm receipt printer.
 * Uses the same isolated-document print as the invoice's 80mm mode, so the
 * page height matches the content exactly. With `autoPrint` the print dialog
 * opens once as soon as the page loads.
 */
export function ThermalPrintButton({
  label = "Print 80mm",
  autoPrint = false,
}: {
  label?: string;
  autoPrint?: boolean;
}) {
  const printed = useRef(false);

  // Show the thermal layout on screen as the preview.
  useEffect(() => {
    document.documentElement.dataset.printMode = "thermal";
    return () => {
      delete document.documentElement.dataset.printMode;
    };
  }, []);

  function print() {
    void printThermalReceipt().catch((error: unknown) => {
      console.error(error);
      window.alert("Could not prepare the 80mm print. Please try again.");
    });
  }

  useEffect(() => {
    if (!autoPrint || printed.current) return;
    printed.current = true;
    print();
  }, [autoPrint]);

  return (
    <Button type="button" onClick={print} className="no-print">
      <Printer className="h-4 w-4" /> {label}
    </Button>
  );
}
