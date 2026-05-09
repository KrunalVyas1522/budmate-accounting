'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Download,
  Printer,
  Send,
  Edit,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { mockInvoices } from '@/lib/mock-data';
import { InvoiceStatus, PaymentStatus } from '@/types';
import Link from 'next/link';

const statusConfig: Record<InvoiceStatus, { label: string; color: string; icon: React.ReactNode }> = {
  DRAFT: { label: 'Draft', color: 'bg-gray-100 text-gray-800', icon: <FileText className="w-4 h-4" /> },
  SENT: { label: 'Sent', color: 'bg-blue-100 text-blue-800', icon: <Send className="w-4 h-4" /> },
  VIEWED: { label: 'Viewed', color: 'bg-purple-100 text-purple-800', icon: <FileText className="w-4 h-4" /> },
  PARTIALLY_PAID: { label: 'Partially Paid', color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="w-4 h-4" /> },
  PAID: { label: 'Paid', color: 'bg-green-100 text-green-800', icon: <CheckCircle2 className="w-4 h-4" /> },
  OVERDUE: { label: 'Overdue', color: 'bg-red-100 text-red-800', icon: <Clock className="w-4 h-4" /> },
  CANCELLED: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800', icon: <XCircle className="w-4 h-4" /> },
};

export default function InvoiceViewPage() {
  const params = useParams();
  const invoiceId = params.id as string;
  
  const invoice = mockInvoices.find((inv) => inv.id === invoiceId) || mockInvoices[0];

  const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  const discountTotal = invoice.items.reduce((sum, item) => sum + (item.discountAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/invoices">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{invoice.invoiceNumber}</h1>
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusConfig[invoice.status].color}`}
              >
                {statusConfig[invoice.status].icon}
                {statusConfig[invoice.status].label}
              </span>
            </div>
            <p className="text-sm text-gray-500">
              Created on {formatDate(invoice.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline">
            <Send className="w-4 h-4 mr-2" />
            Send
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {/* Invoice Header */}
              <div className="p-8 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">INVOICE</h2>
                    <p className="text-lg text-gray-600 mt-1">{invoice.invoiceNumber}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <Badge
                        variant={invoice.paymentStatus === PaymentStatus.COMPLETED ? 'default' : 'destructive'}
                      >
                        {invoice.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Invoice Info */}
              <div className="p-8 grid grid-cols-2 gap-8">
                <div>
                  <p className="text-sm text-gray-500 mb-1">From</p>
                  <p className="font-semibold">Budmate Accounting</p>
                  <p className="text-sm text-gray-600">GSTIN: 27AABCU9603R1ZX</p>
                  <p className="text-sm text-gray-600">Mumbai, Maharashtra</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Bill To</p>
                  <p className="font-semibold">{invoice.customerSnapshot.displayName}</p>
                  {invoice.customerSnapshot.gstin && (
                    <p className="text-sm text-gray-600">GSTIN: {invoice.customerSnapshot.gstin}</p>
                  )}
                  <p className="text-sm text-gray-600">
                    {invoice.customerSnapshot.billingAddress ? 
                      `${invoice.customerSnapshot.billingAddress.line1}${invoice.customerSnapshot.billingAddress.line2 ? ', ' + invoice.customerSnapshot.billingAddress.line2 : ''}, ${invoice.customerSnapshot.billingAddress.city}, ${invoice.customerSnapshot.billingAddress.state} - ${invoice.customerSnapshot.billingAddress.pincode}` 
                      : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Invoice Date</p>
                  <p className="font-medium">{formatDate(invoice.invoiceDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Due Date</p>
                  <p className={`font-medium ${invoice.status === InvoiceStatus.OVERDUE ? 'text-red-600' : ''}`}>
                    {formatDate(invoice.dueDate)}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="px-8">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">#</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Item</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Qty</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Rate</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Tax</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {invoice.items.map((item, index) => {

                      return (
                        <tr key={item.id}>
                          <td className="py-3 px-4 text-sm">{index + 1}</td>
                          <td className="py-3 px-4">
                            <p className="font-medium">{item.description}</p>
                            {item.hsnCode && <p className="text-xs text-gray-500">HSN: {item.hsnCode}</p>}
                          </td>
                          <td className="py-3 px-4 text-right text-sm">
                            {item.quantity} {item.unit}
                          </td>
                          <td className="py-3 px-4 text-right text-sm">{formatCurrency(item.rate)}</td>
                          <td className="py-3 px-4 text-right text-sm">{item.taxRate}%</td>
                          <td className="py-3 px-4 text-right font-medium">{formatCurrency(item.totalAmount)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="p-8 border-t">
                <div className="flex justify-end">
                  <div className="w-full max-w-sm space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Discount</span>
                      <span className="text-red-600">-{formatCurrency(discountTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">CGST</span>
                      <span>{formatCurrency(invoice.taxBreakup.cgst)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">SGST</span>
                      <span>{formatCurrency(invoice.taxBreakup.sgst)}</span>
                    </div>
                    {invoice.taxBreakup.igst > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">IGST</span>
                        <span>{formatCurrency(invoice.taxBreakup.igst)}</span>
                      </div>
                    )}
                    {invoice.taxBreakup?.cess && invoice.taxBreakup.cess > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">CESS</span>
                        <span>{formatCurrency(invoice.taxBreakup?.cess)}</span>
                      </div>
                    )}
                    <div className="pt-3 border-t flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>{formatCurrency(invoice.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Amount Paid</span>
                      <span className="text-green-600">{formatCurrency(invoice.totalPaid || 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-gray-600">Balance Due</span>
                      <span className={invoice.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}>
                        {formatCurrency(invoice.balanceDue)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {(invoice.notes || invoice.termsAndConditions) && (
                <div className="px-8 pb-8">
                  {invoice.notes && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-500 mb-1">Notes</p>
                      <p className="text-sm text-gray-600">{invoice.notes}</p>
                    </div>
                  )}
                  {invoice.termsAndConditions && (
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Terms & Conditions</p>
                      <p className="text-sm text-gray-600">{invoice.termsAndConditions}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              {invoice.paymentHistory && invoice.paymentHistory.length > 0 ? (
                <div className="space-y-4">
                  {invoice.paymentHistory.map((payment, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{formatCurrency(payment.amount)}</p>
                        <p className="text-xs text-gray-500">{formatDate(payment.paymentDate)}</p>
                      </div>
                      <Badge variant="outline">{payment.method}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">No payments recorded</p>
              )}
              {invoice.balanceDue > 0 && (
                <Button className="w-full mt-4 bg-green-600 hover:bg-green-700">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Record Payment
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                  <div>
                    <p className="text-sm font-medium">Invoice Created</p>
                    <p className="text-xs text-gray-500">{formatDate(invoice.createdAt)}</p>
                  </div>
                </div>
                {invoice.sentAt && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2" />
                    <div>
                      <p className="text-sm font-medium">Sent to Customer</p>
                      <p className="text-xs text-gray-500">{formatDate(invoice.sentAt)}</p>
                    </div>
                  </div>
                )}
                {invoice.viewedAt && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2" />
                    <div>
                      <p className="text-sm font-medium">Viewed by Customer</p>
                      <p className="text-xs text-gray-500">{formatDate(invoice.viewedAt)}</p>
                    </div>
                  </div>
                )}
                {invoice.paidAt && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                    <div>
                      <p className="text-sm font-medium">Payment Received</p>
                      <p className="text-xs text-gray-500">{formatDate(invoice.paidAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
