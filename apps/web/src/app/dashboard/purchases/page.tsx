'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  Search,
  ShoppingCart,
  Package,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { purchaseService, notifyListeners } from '@/lib/mock-data-service';
import { Purchase, PurchaseStatus, PurchaseItem } from '@/types';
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

const statusConfig: Record<PurchaseStatus, { label: string; icon: React.ReactNode; color: string }> = {
  DRAFT: { label: 'Draft', icon: <Clock className="w-3 h-3" />, color: 'bg-gray-100 text-gray-800' },
  ORDERED: { label: 'Ordered', icon: <ShoppingCart className="w-3 h-3" />, color: 'bg-blue-100 text-blue-800' },
  RECEIVED: { label: 'Received', icon: <Package className="w-3 h-3" />, color: 'bg-purple-100 text-purple-800' },
  PARTIALLY_PAID: { label: 'Partially Paid', icon: <Clock className="w-3 h-3" />, color: 'bg-yellow-100 text-yellow-800' },
  PAID: { label: 'Paid', icon: <CheckCircle2 className="w-3 h-3" />, color: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelled', icon: <Clock className="w-3 h-3" />, color: 'bg-red-100 text-red-800' },
};

export default function PurchasesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Dialog states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    purchaseNumber: '',
    vendorId: '',
    orderDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    status: PurchaseStatus.DRAFT,
    notes: '',
    items: [] as PurchaseItem[],
  });

  // Load purchases
  useEffect(() => {
    setPurchases(purchaseService.getAll());
  }, [refreshKey]);

  const filteredPurchases = purchases.filter((purchase) => {
    const matchesSearch =
      purchase.purchaseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      purchase.vendor?.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      purchase.items.some((item) =>
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesStatus = statusFilter === 'all' || purchase.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const paidCount = purchases.filter((p) => p.status === PurchaseStatus.PAID).length;
  const pendingCount = purchases.filter((p) =>
    [PurchaseStatus.ORDERED, PurchaseStatus.RECEIVED, PurchaseStatus.PARTIALLY_PAID].includes(p.status)
  ).length;

  const handleCreate = useCallback(() => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
    const totalTaxAmount = formData.items.reduce((sum, item) => sum + item.taxAmount, 0);
    const totalAmount = subtotal + totalTaxAmount;

    purchaseService.create({
      ...formData,
      subtotal,
      totalTaxAmount,
      totalAmount,
      discountAmount: 0,
      amountPaid: 0,
      balanceDue: totalAmount,
      tenantId: 'tenant-1',
      createdBy: 'user-1',
      items: formData.items.length > 0 ? formData.items : [{
        id: `item-${Date.now()}`,
        description: 'Purchase Item',
        quantity: 1,
        unit: 'PCS',
        rate: 0,
        amount: 0,
        taxRate: 18,
        taxAmount: 0,
        totalAmount: 0,
      }],
    } as Omit<Purchase, 'id' | 'createdAt' | 'updatedAt'>);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsCreateOpen(false);
    setFormData({
      purchaseNumber: '',
      vendorId: '',
      orderDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      status: PurchaseStatus.DRAFT,
      notes: '',
      items: [],
    });
  }, [formData]);

  const handleEdit = useCallback(() => {
    if (!selectedPurchase) return;
    purchaseService.update(selectedPurchase.id, formData);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsEditOpen(false);
    setSelectedPurchase(null);
  }, [formData, selectedPurchase]);

  const handleDelete = useCallback(() => {
    if (!selectedPurchase) return;
    purchaseService.delete(selectedPurchase.id);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsDeleteOpen(false);
    setSelectedPurchase(null);
  }, [selectedPurchase]);

  const openEditDialog = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setFormData({
      purchaseNumber: purchase.purchaseNumber,
      vendorId: purchase.vendorId,
      orderDate: purchase.orderDate,
      dueDate: purchase.dueDate || '',
      status: purchase.status,
      notes: purchase.notes || '',
      items: purchase.items,
    });
    setIsEditOpen(true);
  };

  const openDeleteDialog = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setIsDeleteOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
          <p className="text-sm text-gray-500">Manage purchase orders and vendor bills</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              New Purchase Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Purchase Order</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="po-number">PO Number</Label>
                <Input
                  id="po-number"
                  value={formData.purchaseNumber}
                  onChange={(e) => setFormData({ ...formData, purchaseNumber: e.target.value })}
                  placeholder="PO-001"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="order-date">Order Date</Label>
                  <Input
                    id="order-date"
                    type="date"
                    value={formData.orderDate}
                    onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="due-date">Due Date</Label>
                  <Input
                    id="due-date"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as PurchaseStatus })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PurchaseStatus).map((s) => (
                      <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Purchases</p>
                <p className="text-2xl font-bold text-gray-900">{purchases.length}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Value</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalAmount)}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Package className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Paid</p>
                <p className="text-2xl font-bold text-green-600">{paidCount}</p>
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
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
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
                placeholder="Search purchases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.values(PurchaseStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {statusConfig[status].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Purchases List */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium">PO Number</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Vendor</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Order Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Due Date</th>
                  <th className="text-right py-3 px-4 text-sm font-medium">Total</th>
                  <th className="text-right py-3 px-4 text-sm font-medium">Balance</th>
                  <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                  <th className="text-center py-3 px-4 text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredPurchases.map((purchase) => (
                  <tr key={purchase.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-blue-600">{purchase.purchaseNumber}</p>
                      <p className="text-xs text-gray-500">{purchase.items.length} items</p>
                    </td>
                    <td className="py-3 px-4 text-sm">{purchase.vendor?.displayName || '-'}</td>
                    <td className="py-3 px-4 text-sm">{formatDate(purchase.orderDate)}</td>
                    <td className="py-3 px-4 text-sm">{formatDate(purchase?.dueDate || new Date())}</td>
                    <td className="py-3 px-4 text-right font-medium">
                      {formatCurrency(purchase.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className={purchase.balanceDue > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                        {formatCurrency(purchase.balanceDue)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig[purchase.status].color}`}
                      >
                        {statusConfig[purchase.status].icon}
                        {statusConfig[purchase.status].label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEditDialog(purchase)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(purchase)}>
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

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Purchase Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-po-number">PO Number</Label>
              <Input
                id="edit-po-number"
                value={formData.purchaseNumber}
                onChange={(e) => setFormData({ ...formData, purchaseNumber: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-order-date">Order Date</Label>
                <Input
                  id="edit-order-date"
                  type="date"
                  value={formData.orderDate}
                  onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-due-date">Due Date</Label>
                <Input
                  id="edit-due-date"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as PurchaseStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PurchaseStatus).map((s) => (
                    <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
            <DialogTitle>Delete Purchase Order</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to delete purchase order <strong>{selectedPurchase?.purchaseNumber}</strong>? This action cannot be undone.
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
