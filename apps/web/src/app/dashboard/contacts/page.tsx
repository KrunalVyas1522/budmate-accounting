'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Plus,
  Download,
  Eye,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  FileText,
  Edit,
} from 'lucide-react';
import { formatCurrency, getContactTypeColor } from '@/lib/utils';
import { contactService, invoiceService } from '@/lib/mock-data-service';
import { Contact, ContactType } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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

const typeFilters = [
  { value: 'ALL', label: 'All Contacts' },
  { value: ContactType.CUSTOMER, label: 'Customers' },
  { value: ContactType.VENDOR, label: 'Vendors' },
  { value: ContactType.BOTH, label: 'Both' },
];

export default function ContactsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Dialog states
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    phone: '',
    gstin: '',
    billingLine1: '',
    billingCity: '',
    billingState: '',
    billingPincode: '',
    type: ContactType.BOTH,
    paymentTermsDays: 30,
    notes: '',
  });

  // Load contacts
  useEffect(() => {
    setContacts(contactService.getAll());
  }, [refreshKey]);

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.gstin?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = typeFilter === 'ALL' || contact.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const getContactInvoiceCount = (contactId: string) => {
    return invoiceService.getAll().filter((inv) => inv.customerId === contactId).length;
  };

  const getContactTotal = (contactId: string) => {
    return invoiceService.getAll()
      .filter((inv) => inv.customerId === contactId)
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
  };

  const handleDelete = useCallback(() => {
    if (!selectedContact) return;
    contactService.delete(selectedContact.id);
    setRefreshKey((k) => k + 1);
    setIsDeleteOpen(false);
    setSelectedContact(null);
  }, [selectedContact]);

  const openEditDialog = (contact: Contact) => {
    setSelectedContact(contact);
    setFormData({
      displayName: contact.displayName,
      email: contact.email || '',
      phone: contact.phone || '',
      gstin: contact.gstin || '',
      billingLine1: contact.billingLine1 || contact.billingAddress?.line1 || '',
      billingCity: contact.billingCity || contact.billingAddress?.city || '',
      billingState: contact.billingState || contact.billingAddress?.state || '',
      billingPincode: contact.billingPincode || contact.billingAddress?.pincode || '',
      type: contact.type,
      paymentTermsDays: contact.paymentTermsDays || 30,
      notes: contact.notes || '',
    });
    setIsEditOpen(true);
  };

  const openDeleteDialog = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDeleteOpen(true);
  };

  const handleEdit = useCallback(() => {
    if (!selectedContact) return;
    contactService.update(selectedContact.id, {
      ...formData,
      billingAddress: {
        line1: formData.billingLine1,
        city: formData.billingCity,
        state: formData.billingState,
        pincode: formData.billingPincode,
        country: 'India',
      },
    });
    setRefreshKey((k) => k + 1);
    setIsEditOpen(false);
    setSelectedContact(null);
  }, [formData, selectedContact]);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <p className="text-gray-500">Manage your customers and vendors</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => router.push('/dashboard/contacts/create')}>
            <Plus className="w-4 h-4 mr-2" />
            Add Contact
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contacts.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contacts.filter((c) => c.type === ContactType.CUSTOMER || c.type === ContactType.BOTH).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Vendors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contacts.filter((c) => c.type === ContactType.VENDOR || c.type === ContactType.BOTH).length}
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
                placeholder="Search contacts by name, GSTIN, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
              {typeFilters.map((filter) => (
                <Button
                  key={filter.value}
                  variant={typeFilter === filter.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTypeFilter(filter.value)}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredContacts.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center">
              <User className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No contacts found</p>
              <p className="text-sm text-gray-400">Add your first contact to get started</p>
            </CardContent>
          </Card>
        ) : (
          filteredContacts.map((contact) => (
            <Card key={contact.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{contact.displayName}</h3>
                      <p className="text-sm text-gray-500">{contact.companyName || 'Individual'}</p>
                    </div>
                  </div>
                  <Badge className={getContactTypeColor(contact.type)}>{contact.type}</Badge>
                </div>

                <div className="space-y-2 text-sm">
                  {contact.gstin && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <span className="font-medium">GSTIN:</span>
                      <span>{contact.gstin}</span>
                    </div>
                  )}
                  {contact.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span>{contact.email}</span>
                    </div>
                  )}
                  {contact.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{contact.phone}</span>
                    </div>
                  )}
                  {contact.billingCity && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{contact.billingCity}, {contact.billingState}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Invoices</p>
                    <p className="font-semibold">{getContactInvoiceCount(contact.id)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Business</p>
                    <p className="font-semibold">{formatCurrency(getContactTotal(contact.id))}</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" asChild>
                    <Link href={`/dashboard/contacts/${contact.id}`}>
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1" asChild>
                    <Link href={`/dashboard/invoices/create?customer=${contact.id}`}>
                      <FileText className="w-4 h-4 mr-1" />
                      Invoice
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(contact)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600"
                    onClick={() => openDeleteDialog(contact)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Contact</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div>
              <Label htmlFor="edit-name">Display Name *</Label>
              <Input
                id="edit-name"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-gstin">GSTIN</Label>
              <Input
                id="edit-gstin"
                value={formData.gstin}
                onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-address">Address Line 1</Label>
              <Input
                id="edit-address"
                value={formData.billingLine1}
                onChange={(e) => setFormData({ ...formData, billingLine1: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="edit-city">City</Label>
                <Input
                  id="edit-city"
                  value={formData.billingCity}
                  onChange={(e) => setFormData({ ...formData, billingCity: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-state">State</Label>
                <Input
                  id="edit-state"
                  value={formData.billingState}
                  onChange={(e) => setFormData({ ...formData, billingState: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-pincode">Pincode</Label>
                <Input
                  id="edit-pincode"
                  value={formData.billingPincode}
                  onChange={(e) => setFormData({ ...formData, billingPincode: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes..."
              />
            </div>
            <div>
              <Label htmlFor="edit-type">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v as ContactType })}
              >
                <SelectTrigger id="edit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ContactType.CUSTOMER}>Customer</SelectItem>
                  <SelectItem value={ContactType.VENDOR}>Vendor</SelectItem>
                  <SelectItem value={ContactType.BOTH}>Both</SelectItem>
                </SelectContent>
              </Select>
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
            <DialogTitle>Delete Contact</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to delete <strong>{selectedContact?.displayName}</strong>? This action cannot be undone.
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
