import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, CreditCard, Receipt } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useStudentFees } from "../hooks/useQueries";

function formatAmount(amt: bigint) {
  return `$${(Number(amt) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function Fees() {
  const { data: fees, isLoading } = useStudentFees();

  const handlePayment = () => {
    toast.info("Payment gateway integration coming soon!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Fees &amp; Payments
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          View your fee breakdown and payment history
        </p>
      </div>

      {/* Outstanding balance card */}
      <Card className="shadow-card border-border" data-ocid="fees.card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-primary" />
            Outstanding Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-36" />
              <Skeleton className="h-4 w-48" />
            </div>
          ) : fees ? (
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Total Outstanding
                  </p>
                  <p className="text-4xl font-bold text-foreground">
                    {formatAmount(fees.totalOutstanding)}
                  </p>
                </div>
                <Badge
                  className="bg-warning-bg text-warning-text border-0 font-semibold text-sm px-3 py-1"
                  data-ocid="fees.toggle"
                >
                  Pending
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Due by <strong>{formatDate(fees.dueDate)}</strong>
              </p>
              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-border">
                {[
                  { label: "Tuition", value: fees.feeBreakdown.tuition },
                  { label: "Facilities", value: fees.feeBreakdown.facilities },
                  { label: "Activity Fee", value: fees.feeBreakdown.activity },
                ].map((feeItem) => (
                  <div
                    key={feeItem.label}
                    className="text-center p-3 rounded-lg"
                    style={{ background: "oklch(0.93 0.03 210)" }}
                  >
                    <p className="text-xs text-muted-foreground mb-1">
                      {feeItem.label}
                    </p>
                    <p className="font-bold text-sm text-primary">
                      {formatAmount(feeItem.value)}
                    </p>
                  </div>
                ))}
              </div>
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                onClick={handlePayment}
                data-ocid="fees.primary_button"
              >
                <CreditCard className="w-4 h-4" />
                Make Payment
              </Button>
            </div>
          ) : (
            <p
              className="text-muted-foreground text-sm"
              data-ocid="fees.error_state"
            >
              No fee data found
            </p>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary" />
            Payment History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : fees?.paymentHistory && fees.paymentHistory.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-semibold">Date</TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fees.paymentHistory.map((payment, idx) => (
                  <TableRow
                    key={`${payment.date}-${payment.amount}`}
                    data-ocid={`fees.item.${idx + 1}`}
                  >
                    <TableCell className="text-sm">
                      {formatDate(payment.date)}
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-right">
                      {formatAmount(payment.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge className="bg-success/15 text-success border-0">
                        Paid
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-8 text-center" data-ocid="fees.empty_state">
              <Receipt className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">
                No payment history
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
