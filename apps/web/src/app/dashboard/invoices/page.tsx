'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Send,
  FileText,
  Download,
} from 'lucide-react';
import { formatCurrency, formatDate, getInvoiceStatusColor } from '@/lib/utils';
import { invoiceService, notifyListeners } from '@/lib/mock-data-service';
import { Invoice, InvoiceStatus } from '@/types';
import Link from 'next/link';

const statusFilters = [
  { value: 'ALL', label: 'All Invoices' },
  { value: InvoiceStatus.DRAFT, label: 'Draft' },
  { value: InvoiceStatus.SENT, label: 'Sent' },
  { value: InvoiceStatus.PAID, label: 'Paid' },
  { value: InvoiceStatus.PARTIALLY_PAID, label: 'Partially Paid' },
  { value: InvoiceStatus.OVERDUE, label: 'Overdue' },
  { value: InvoiceStatus.CANCELLED, label: 'Cancelled' },
];

export default function InvoicesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load invoices from service
  useEffect(() => {
    setInvoices(invoiceService.getAll());
  }, [refreshKey]);

  // Subscribe to data changes
  useEffect(() => {
    const unsubscribe = invoiceService.subscribe?.(() => {
      setRefreshKey((k) => k + 1);
    }) || (() => {});
    return unsubscribe;
  }, []);

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customerSnapshot.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customerSnapshot.gstin?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || invoice.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleDelete = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      invoiceService.delete(id);
      notifyListeners();
      setRefreshKey((k) => k + 1);
    }
  }, []);

  const handleSend = useCallback((id: string) => {
    invoiceService.update(id, { status: InvoiceStatus.SENT, sentAt: new Date().toISOString() });
    notifyListeners();
    setRefreshKey((k) => k + 1);
  }, []);

  const stats = {
    total: filteredInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
    count: filteredInvoices.length,
    outstanding: filteredInvoices
      .filter((inv) => inv.status !== InvoiceStatus.PAID && inv.status !== InvoiceStatus.CANCELLED)
      .reduce((sum, inv) => sum + inv.balanceDue, 0),
    overdue: filteredInvoices
      .filter((inv) => inv.status === InvoiceStatus.OVERDUE)
      .reduce((sum, inv) => sum + inv.balanceDue, 0),
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500">Manage and track all your invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button asChild>
            <Link href="/dashboard/invoices/create">
              <Plus className="w-4 h-4 mr-2" />
              New Invoice
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.total)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.count}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(stats.outstanding)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(stats.overdue)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search invoices, customers, GSTIN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
              {statusFilters.map((filter) => (
                <Button
                  key={filter.value}
                  variant={statusFilter === filter.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(filter.value)}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Invoice #</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Due Date</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Amount</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No invoices found</p>
                      <p className="text-sm">Create your first invoice to get started</p>
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900">{invoice.invoiceNumber}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900">{invoice.customerSnapshot.displayName}</div>
                        <div className="text-sm text-gray-500">{invoice.customerSnapshot.gstin}</div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{formatDate(invoice.invoiceDate)}</td>
                      <td className="py-4 px-4 text-gray-600">{formatDate(invoice.dueDate)}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="font-medium text-gray-900">{formatCurrency(invoice.totalAmount)}</div>
                        {invoice.balanceDue > 0 && (
                          <div className="text-sm text-orange-600">
                            Due: {formatCurrency(invoice.balanceDue)}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <Badge className={getInvoiceStatusColor(invoice.status)}>
                          {invoice.status.replace('_', ' ')}
                        </Badge>
                        <div className="text-xs text-gray-500 mt-1">{invoice.paymentStatus}</div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/dashboard/invoices/${invoice.id}`}>
                              <Eye className="w-4 h-4" />
                            </Link>
                          </Button>
                          {invoice.status === InvoiceStatus.DRAFT && (
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/invoices/${invoice.id}/edit`}>
                                <Edit className="w-4 h-4" />
                              </Link>
                            </Button>
                          )}
                          {invoice.status === InvoiceStatus.DRAFT && (
                            <Button variant="ghost" size="sm" onClick={() => handleSend(invoice.id)}>
                              <Send className="w-4 h-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(invoice.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
