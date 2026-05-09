'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';  
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Calculator,
  Save,
  Send,
  Building2,
} from 'lucide-react';
import { formatCurrency, generateInvoiceNumber } from '@/lib/utils';
import { contactService, invoiceService } from '@/lib/mock-data-service';
import { InvoiceStatus, PaymentStatus } from '@/types';
import Link from 'next/link';

interface InvoiceItem {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  unit: string;
  rate: number;
  taxRate: number;
  discount: number;
}

export default function CreateInvoicePage() {
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: '1',
      description: '',
      hsnCode: '',
      quantity: 1,
      unit: 'NOS',
      rate: 0,
      taxRate: 18,
      discount: 0,
    },
  ]);

  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Payment due within 30 days');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const customers = contactService.getCustomers();
  const selectedCustomerData = customers.find((c) => c.id === selectedCustomer);

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Math.random().toString(36).substr(2, 9),
        description: '',
        hsnCode: '',
        quantity: 1,
        unit: 'NOS',
        rate: 0,
        taxRate: 18,
        discount: 0,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const calculateItemAmount = (item: InvoiceItem) => {
    const subtotal = item.quantity * item.rate;
    const discountAmount = subtotal * (item.discount / 100);
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * (item.taxRate / 100);
    return { subtotal, discountAmount, taxableAmount, taxAmount, total: taxableAmount + taxAmount };
  };

  const totals = items.reduce(
    (acc, item) => {
      const { subtotal, discountAmount, taxableAmount, taxAmount } = calculateItemAmount(item);
      return {
        subtotal: acc.subtotal + subtotal,
        discount: acc.discount + discountAmount,
        taxable: acc.taxable + taxableAmount,
        tax: acc.tax + taxAmount,
        total: acc.total + taxableAmount + taxAmount,
      };
    },
    { subtotal: 0, discount: 0, taxable: 0, tax: 0, total: 0 }
  );

  const handleSubmit = async (action: 'DRAFT' | 'SENT') => {
    if (!selectedCustomer) {
      alert('Please select a customer');
      return;
    }

    if (items.some(item => !item.description)) {
      alert('Please fill in all item descriptions');
      return;
    }

    setIsSubmitting(true);

    try {
      const customer = selectedCustomerData!;
      const invoiceNumber = generateInvoiceNumber();
      
      const invoiceItems = items.map(item => {
        const { subtotal, discountAmount, taxAmount, total } = calculateItemAmount(item);
        return {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          description: item.description,
          hsnCode: item.hsnCode,
          quantity: item.quantity,
          unit: item.unit,
          rate: item.rate,
          amount: subtotal,
          taxRate: item.taxRate,
          taxAmount: taxAmount,
          totalAmount: total,
          discountAmount: discountAmount,
        };
      });

      const taxBreakup = {
        cgst: totals.tax / 2,
        sgst: totals.tax / 2,
        igst: 0,
        totalTax: totals.tax,
      };

      const newInvoice = invoiceService.create({
        tenantId: 'tenant-1',
        invoiceNumber,
        invoiceDate,
        dueDate,
        customerId: customer.id,
        customerSnapshot: {
          id: customer.id,
          displayName: customer.displayName,
          companyName: customer.companyName,
          gstin: customer.gstin,
          phone: customer.phone,
          email: customer.email,
          billingAddress: customer.billingAddress || {
            line1: '',
            city: '',
            state: '',
            pincode: '',
            country: 'India',
          },
          shippingAddress: customer.shippingAddress,
        },
        items: invoiceItems,
        subtotal: totals.subtotal,
        totalTaxAmount: totals.tax,
        totalAmount: totals.total,
        discountAmount: totals.discount,
        amountPaid: 0,
        balanceDue: totals.total,
        taxBreakup,
        notes,
        termsAndConditions: terms,
        status: action === 'DRAFT' ? InvoiceStatus.DRAFT : InvoiceStatus.SENT,
        paymentStatus: PaymentStatus.PENDING,
        createdBy: 'user-1',
        sentAt: action === 'SENT' ? new Date().toISOString() : undefined,
      });

      router.push(`/dashboard/invoices/${newInvoice.id}`);
    } catch (error) {
      console.error('Failed to create invoice:', error);
      alert('Failed to create invoice. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
            <p className="text-sm text-gray-500">Draft • {generateInvoiceNumber()}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleSubmit('DRAFT')} disabled={isSubmitting}>
            <Save className="w-4 h-4 mr-2" />
            Save as Draft
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => handleSubmit('SENT')} disabled={isSubmitting || !selectedCustomer}>
            <Send className="w-4 h-4 mr-2" />
            Create & Send
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Customer Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Customer *</Label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.displayName} {customer.gstin && `• ${customer.gstin}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedCustomerData && (
                <div className="p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
                  <p className="font-medium">{selectedCustomerData.displayName}</p>
                  {selectedCustomerData.companyName && (
                    <p className="text-gray-600">{selectedCustomerData.companyName}</p>
                  )}
                  <p className="text-gray-600">
                    {selectedCustomerData.billingAddress ? 
                      `${selectedCustomerData.billingAddress.line1}${selectedCustomerData.billingAddress.line2 ? ', ' + selectedCustomerData.billingAddress.line2 : ''}, ${selectedCustomerData.billingAddress.city}, ${selectedCustomerData.billingAddress.state} - ${selectedCustomerData.billingAddress.pincode}` 
                      : '-'}
                  </p>
                  {selectedCustomerData.gstin && (
                    <p className="text-gray-600">GSTIN: {selectedCustomerData.gstin}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoice Items */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Items
              </CardTitle>
              <Button onClick={addItem} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-4 border rounded-lg space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-500">Item #{index + 1}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2 md:col-span-2">
                        <Label>Description *</Label>
                        <Input
                          value={item.description}
                          onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                          placeholder="Item description"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>HSN Code</Label>
                        <Input
                          value={item.hsnCode}
                          onChange={(e) => updateItem(item.id, 'hsnCode', e.target.value)}
                          placeholder="HSN/SAC"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Unit</Label>
                        <Select
                          value={item.unit}
                          onValueChange={(value) => updateItem(item.id, 'unit', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="NOS">NOS - Numbers</SelectItem>
                            <SelectItem value="PCS">PCS - Pieces</SelectItem>
                            <SelectItem value="KG">KG - Kilograms</SelectItem>
                            <SelectItem value="LTR">LTR - Liters</SelectItem>
                            <SelectItem value="BOX">BOX - Boxes</SelectItem>
                            <SelectItem value="SET">SET - Sets</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Quantity *</Label>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Rate (₹) *</Label>
                        <Input
                          type="number"
                          value={item.rate}
                          onChange={(e) => updateItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>GST Rate (%)</Label>
                        <Select
                          value={item.taxRate.toString()}
                          onValueChange={(value) => updateItem(item.id, 'taxRate', parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">0%</SelectItem>
                            <SelectItem value="5">5%</SelectItem>
                            <SelectItem value="12">12%</SelectItem>
                            <SelectItem value="18">18%</SelectItem>
                            <SelectItem value="28">28%</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Discount (%)</Label>
                        <Input
                          type="number"
                          value={item.discount}
                          onChange={(e) => updateItem(item.id, 'discount', parseFloat(e.target.value) || 0)}
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-sm text-gray-500">
                        Amount: {formatCurrency(calculateItemAmount(item).total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notes & Terms */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Notes</Label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 border rounded-lg text-sm min-h-[80px]"
                  placeholder="Additional notes for the customer"
                />
              </div>
              <div className="space-y-2">
                <Label>Terms & Conditions</Label>
                <textarea
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="w-full p-3 border rounded-lg text-sm min-h-[80px]"
                  placeholder="Payment terms and conditions"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Invoice Details */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Invoice Date *</Label>
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Due Date *</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Invoice Number</Label>
                <Input value={generateInvoiceNumber()} disabled />
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatCurrency(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-red-600">-{formatCurrency(totals.discount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Taxable Amount</span>
                  <span>{formatCurrency(totals.taxable)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (GST)</span>
                  <span>{formatCurrency(totals.tax)}</span>
                </div>
                <div className="pt-3 border-t flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(totals.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
