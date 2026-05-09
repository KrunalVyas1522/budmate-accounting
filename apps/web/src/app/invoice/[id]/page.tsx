'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  Printer,
  Share2,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  MapPin,
  Phone,
  Mail,
  FileText,
  Receipt,
  ArrowLeft,
} from 'lucide-react';
import { formatCurrency, formatDate, numberToWords, getInvoiceStatusColor } from '@/lib/utils';
import { mockInvoices, mockTenant } from '@/lib/mock-data';
import { InvoiceStatus } from '@/types';

export default function CustomerInvoiceViewPage() {
  const params = useParams();
  const invoiceId = params.id as string;
  
  // Find invoice from mock data
  const invoice = mockInvoices.find((inv) => inv.id === invoiceId) || mockInvoices[0];
  
  const isPaid = invoice.status === InvoiceStatus.PAID;
  const isOverdue = invoice.status === InvoiceStatus.OVERDUE;
  const isPending = invoice.status === InvoiceStatus.SENT || invoice.status === InvoiceStatus.VIEWED;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900">{mockTenant.tradeName}</h1>
              <p className="text-xs text-gray-500">GST: {mockTenant.gstin}</p>
            </div>
          </div>
          <Badge className={getInvoiceStatusColor(invoice.status)}>
            {invoice.status.replace('_', ' ')}
          </Badge>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Action Bar */}
        <div className="flex flex-wrap gap-2 no-print">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex-1" />
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
        </div>

        {/* Payment Alert */}
        {isPending && (
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-orange-600" />
                <div className="flex-1">
                  <p className="font-medium text-orange-900">Payment Due</p>
                  <p className="text-sm text-orange-700">
                    Amount of {formatCurrency(invoice.balanceDue)} is due by {formatDate(invoice.dueDate)}
                  </p>
                </div>
                <Button className="bg-orange-600 hover:bg-orange-700">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay Now
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isOverdue && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <div className="flex-1">
                  <p className="font-medium text-red-900">Payment Overdue</p>
                  <p className="text-sm text-red-700">
                    This invoice was due on {formatDate(invoice.dueDate)}. Please make the payment as soon as possible.
                  </p>
                </div>
                <Button variant="destructive">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay Now
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isPaid && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">Payment Received</p>
                  <p className="text-sm text-green-700">
                    Thank you! Your payment of {formatCurrency(invoice.totalAmount)} was received on {formatDate(invoice.paidAt || '')}.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Invoice */}
        <Card className="print-container">
          <CardContent className="p-8">
            {/* Invoice Header */}
            <div className="flex flex-col md:flex-row justify-between gap-6 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">TAX INVOICE</h2>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Invoice #:</span> {invoice.invoiceNumber}</p>
                  <p><span className="font-medium">Date:</span> {formatDate(invoice.invoiceDate)}</p>
                  <p><span className="font-medium">Due Date:</span> {formatDate(invoice.dueDate)}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 justify-end mb-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <span className="font-bold text-lg">{mockTenant.tradeName}</span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>{mockTenant.address.line1}</p>
                  <p>{mockTenant.address.city}, {mockTenant.address.state} - {mockTenant.address.pincode}</p>
                  <p>GSTIN: {mockTenant.gstin}</p>
                  <p>PAN: {mockTenant.pan}</p>
                </div>
              </div>
            </div>

            {/* Bill To */}
            <div className="grid md:grid-cols-2 gap-6 mb-8 p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Bill To:</h3>
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{invoice.customerSnapshot.displayName}</p>
                  {invoice.customerSnapshot.companyName && (
                    <p>{invoice.customerSnapshot.companyName}</p>
                  )}
                  <p className="flex items-center gap-1 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {invoice.customerSnapshot.billingAddress.line1}
                  </p>
                  <p className="text-gray-600">
                    {invoice.customerSnapshot.billingAddress.city}, {invoice.customerSnapshot.billingAddress.state} - {invoice.customerSnapshot.billingAddress.pincode}
                  </p>
                  {invoice.customerSnapshot.gstin && (
                    <p className="text-gray-600">GSTIN: {invoice.customerSnapshot.gstin}</p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Contact:</h3>
                <div className="space-y-1 text-sm">
                  {invoice.customerSnapshot.phone && (
                    <p className="flex items-center gap-1 text-gray-600">
                      <Phone className="w-4 h-4" />
                      {invoice.customerSnapshot.phone}
                    </p>
                  )}
                  {invoice.customerSnapshot.email && (
                    <p className="flex items-center gap-1 text-gray-600">
                      <Mail className="w-4 h-4" />
                      {invoice.customerSnapshot.email}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <table className="w-full mb-6">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium">Description</th>
                  <th className="text-center py-3 px-4 text-sm font-medium">HSN</th>
                  <th className="text-center py-3 px-4 text-sm font-medium">Qty</th>
                  <th className="text-right py-3 px-4 text-sm font-medium">Rate</th>
                  <th className="text-right py-3 px-4 text-sm font-medium">Amount</th>
                  <th className="text-right py-3 px-4 text-sm font-medium">Tax</th>
                  <th className="text-right py-3 px-4 text-sm font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-3 px-4">
                      <p className="font-medium">{item.description}</p>
                    </td>
                    <td className="py-3 px-4 text-center text-sm">{item.hsnCode}</td>
                    <td className="py-3 px-4 text-center text-sm">{item.quantity} {item.unit}</td>
                    <td className="py-3 px-4 text-right text-sm">{formatCurrency(item.rate)}</td>
                    <td className="py-3 px-4 text-right text-sm">{formatCurrency(item.amount)}</td>
                    <td className="py-3 px-4 text-right text-sm">{formatCurrency(item.taxAmount)}</td>
                    <td className="py-3 px-4 text-right font-medium">{formatCurrency(item.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div className="md:w-1/2">
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Amount in Words:</span><br />
                  {numberToWords(invoice.totalAmount)}
                </p>
                {invoice.notes && (
                  <div className="mt-4">
                    <p className="font-medium text-sm">Notes:</p>
                    <p className="text-sm text-gray-600">{invoice.notes}</p>
                  </div>
                )}
              </div>
              <div className="md:w-1/2 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                {invoice.discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount:</span>
                    <span>-{formatCurrency(invoice.discountAmount)}</span>
                  </div>
                )}
                <div className="border-t pt-2 space-y-1">
                  {invoice.taxBreakup.cgst > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>CGST:</span>
                      <span>{formatCurrency(invoice.taxBreakup.cgst)}</span>
                    </div>
                  )}
                  {invoice.taxBreakup.sgst > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>SGST:</span>
                      <span>{formatCurrency(invoice.taxBreakup.sgst)}</span>
                    </div>
                  )}
                  {invoice.taxBreakup.igst > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>IGST:</span>
                      <span>{formatCurrency(invoice.taxBreakup.igst)}</span>
                    </div>
                  )}
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>{formatCurrency(invoice.totalAmount)}</span>
                </div>
                {invoice.amountPaid > 0 && (
                  <>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Amount Paid:</span>
                      <span>-{formatCurrency(invoice.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between font-medium text-orange-600">
                      <span>Balance Due:</span>
                      <span>{formatCurrency(invoice.balanceDue)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            {invoice.termsAndConditions && (
              <div className="mt-8 pt-4 border-t">
                <p className="font-medium text-sm mb-1">Terms & Conditions:</p>
                <p className="text-xs text-gray-600">{invoice.termsAndConditions}</p>
              </div>
            )}

            <div className="mt-8 text-center text-xs text-gray-500">
              <p>This is a computer generated invoice and does not require signature.</p>
              <p className="mt-1">Generated by Budmate Accounting Software</p>
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        {!isPaid && (
          <Card>
            <CardHeader>
              <CardTitle>Payment Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <CreditCard className="w-6 h-6" />
                  <span className="text-xs">UPI / Card</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <Building2 className="w-6 h-6" />
                  <span className="text-xs">Net Banking</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <FileText className="w-6 h-6" />
                  <span className="text-xs">NEFT / RTGS</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <Receipt className="w-6 h-6" />
                  <span className="text-xs">Cash</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
