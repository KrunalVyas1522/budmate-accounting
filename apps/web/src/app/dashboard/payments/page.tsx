'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Search,
  CreditCard,
  ArrowDownLeft,
  Banknote,
  Wallet,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
  Plus,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { paymentService, notifyListeners } from '@/lib/mock-data-service';
import { mockBankAccounts, mockTransactions } from '@/lib/mock-data';
import { Payment, PaymentMethod, PaymentStatus, TransactionType } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const paymentStatusConfig: Record<PaymentStatus, { label: string; color: string }> = {
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-800' },
  REFUNDED: { label: 'Refunded', color: 'bg-purple-100 text-purple-800' },
  PARTIAL: { label: 'Partial', color: 'bg-orange-100 text-orange-800' },
  FULL: { label: 'Full', color: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
};

const methodConfig: Record<PaymentMethod, { label: string; icon: React.ReactNode }> = {
  CASH: { label: 'Cash', icon: <Banknote className="w-4 h-4" /> },
  BANK_TRANSFER: { label: 'Bank Transfer', icon: <Wallet className="w-4 h-4" /> },
  CHEQUE: { label: 'Cheque', icon: <CreditCard className="w-4 h-4" /> },
  UPI: { label: 'UPI', icon: <CreditCard className="w-4 h-4" /> },
  NEFT: { label: 'NEFT', icon: <ArrowDownLeft className="w-4 h-4" /> },
  IMPS: { label: 'IMPS', icon: <ArrowDownLeft className="w-4 h-4" /> },
  RTGS: { label: 'RTGS', icon: <ArrowDownLeft className="w-4 h-4" /> },
  CARD: { label: 'Card', icon: <CreditCard className="w-4 h-4" /> },
  [PaymentMethod.CREDIT_CARD]: {
    label: 'Credit Card',
    icon: <CreditCard className="w-4 h-4" />
  },
  [PaymentMethod.DEBIT_CARD]: {
    label: 'Debit Card',
    icon: <CreditCard className="w-4 h-4" />
  }
};

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('payments');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Dialog states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    transactionNumber: '',
    amount: '',
    method: PaymentMethod.BANK_TRANSFER,
    paymentDate: new Date().toISOString().split('T')[0],
    reference: '',
    notes: '',
    status: PaymentStatus.PENDING,
    transactionType: TransactionType.EXPENSE,
  });

  // Load payments
  useEffect(() => {
    setPayments(paymentService.getAll());
  }, [refreshKey]);

  const filteredPayments = payments.filter(
    (p) =>
      p.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.notes?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const completedCount = payments.filter((p) => p.status === PaymentStatus.COMPLETED).length;

  const handleCreate = useCallback(() => {
    paymentService.create({
      ...formData,
      amount: parseFloat(formData.amount || '0'),
      tenantId: 'tenant-1',
      createdBy: 'user-1',
    } as Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsCreateOpen(false);
    setFormData({
      transactionNumber: '',
      amount: '',
      method: PaymentMethod.BANK_TRANSFER,
      paymentDate: new Date().toISOString().split('T')[0],
      reference: '',
      notes: '',
      status: PaymentStatus.PENDING,
      transactionType: TransactionType.EXPENSE,
    });
  }, [formData]);

  const handleEdit = useCallback(() => {
    if (!selectedPayment) return;
    paymentService.update(selectedPayment.id, {
      ...formData,
      amount: parseFloat(formData.amount || '0'),
    });
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsEditOpen(false);
    setSelectedPayment(null);
  }, [formData, selectedPayment]);

  const handleDelete = useCallback(() => {
    if (!selectedPayment) return;
    paymentService.delete(selectedPayment.id);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsDeleteOpen(false);
    setSelectedPayment(null);
  }, [selectedPayment]);

  const openEditDialog = (payment: Payment) => {
    setSelectedPayment(payment);
    setFormData({
      transactionNumber: payment.transactionNumber,
      amount: payment.amount.toString(),
      method: payment.method,
      paymentDate: payment.paymentDate,
      reference: payment.reference || '',
      notes: payment.notes || '',
      status: payment.status,
      transactionType: payment.transactionType,
    });
    setIsEditOpen(true);
  };

  const openDeleteDialog = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDeleteOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500">Track and manage all payments</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Record Payment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Record Payment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="tx-number">Transaction Number</Label>
                  <Input
                    id="tx-number"
                    value={formData.transactionNumber}
                    onChange={(e) => setFormData({ ...formData, transactionNumber: e.target.value })}
                    placeholder="TXN-001"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="date">Payment Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.paymentDate}
                      onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="method">Payment Method</Label>
                  <Select
                    value={formData.method}
                    onValueChange={(v) => setFormData({ ...formData, method: v as PaymentMethod })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(PaymentMethod).map((m) => (
                        <SelectItem key={m} value={m}>{methodConfig[m]?.label || m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reference">Reference</Label>
                  <Input
                    id="reference"
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    placeholder="Invoice # or reference"
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Input
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes..."
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">Record Payment</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Payments</p>
                <p className="text-2xl font-bold text-gray-900">{payments.length}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalAmount)}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Wallet className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-green-600">{completedCount}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {payments.filter((p) => p.status === PaymentStatus.PENDING).length}
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bank Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockBankAccounts.map((account) => (
          <Card key={account.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Wallet className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{account.accountName}</p>
                    <p className="text-sm text-gray-500">{account.bankName}</p>
                  </div>
                </div>
                <Badge variant={account.isDefault ? 'default' : 'outline'}>
                  {account.isDefault ? 'Default' : account.accountType}
                </Badge>
              </div>
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-500">Account Number</p>
                <p className="font-medium text-gray-900">****{account.accountNumber.slice(-4)}</p>
              </div>
              {account.currentBalance !== undefined && (
                <div className="mt-3">
                  <p className="text-sm text-gray-500">Balance</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(account.currentBalance)}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search payments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Reference</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Method</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Amount</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredPayments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm">{formatDate(payment.paymentDate)}</td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{payment.reference || '-'}</p>
                          {payment.notes && <p className="text-xs text-gray-500">{payment.notes}</p>}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-2 text-sm">
                            {methodConfig[payment.method].icon}
                            {methodConfig[payment.method].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-medium">
                          {formatCurrency(payment.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${paymentStatusConfig[payment.status].color}`}
                          >
                            {paymentStatusConfig[payment.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(payment)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(payment)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Description</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Type</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Amount</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {mockTransactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm">{formatDate(transaction.transactionDate)}</td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{transaction.description}</p>
                          <p className="text-xs text-gray-500">{transaction.category}</p>
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={transaction.type === TransactionType.INCOME ? 'default' : 'destructive'}
                          >
                            {transaction.type}
                          </Badge>
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-medium ${
                            transaction.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {transaction.type === TransactionType.INCOME ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </td>
                        <td className="py-3 px-4 text-right font-medium">
                          {formatCurrency(transaction.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-tx-number">Transaction Number</Label>
              <Input
                id="edit-tx-number"
                value={formData.transactionNumber}
                onChange={(e) => setFormData({ ...formData, transactionNumber: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-amount">Amount</Label>
                <Input
                  id="edit-amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-date">Payment Date</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-method">Payment Method</Label>
              <Select
                value={formData.method}
                onValueChange={(v) => setFormData({ ...formData, method: v as PaymentMethod })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PaymentMethod).map((m) => (
                    <SelectItem key={m} value={m}>{methodConfig[m]?.label || m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-reference">Reference</Label>
              <Input
                id="edit-reference"
                value={formData.reference}
                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Payment</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to delete payment <strong>{selectedPayment?.transactionNumber}</strong>? This action cannot be undone.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
