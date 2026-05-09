'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Search,
  Users,
  TrendingUp,
  Phone,
  Mail,
  Building2,
  MoreHorizontal,
  Star,
  Calendar,
  MessageSquare,
  Briefcase,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { crmService, notifyListeners } from '@/lib/mock-data-service';
import { mockContacts, mockInteractions, mockOpportunities } from '@/lib/mock-data';
import { CRMLead, Opportunity, OpportunityStatus, ContactType, LeadStatus, LeadSource } from '@/types';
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

const opportunityStatusConfig: Record<OpportunityStatus, { label: string; color: string }> = {
  NEW: { label: 'New', color: 'bg-gray-100 text-gray-800' },
  QUALIFIED: { label: 'Qualified', color: 'bg-blue-100 text-blue-800' },
  PROPOSAL: { label: 'Proposal', color: 'bg-yellow-100 text-yellow-800' },
  NEGOTIATION: { label: 'Negotiation', color: 'bg-orange-100 text-orange-800' },
  WON: { label: 'Won', color: 'bg-green-100 text-green-800' },
  LOST: { label: 'Lost', color: 'bg-red-100 text-red-800' },
  CLOSED_WON: { label: 'Closed Won', color: 'bg-green-100 text-green-800' },
  CLOSED_LOST: { label: 'Closed Lost', color: 'bg-red-100 text-red-800' },
};

const leadStatusConfig: Record<LeadStatus, { label: string; color: string }> = {
  NEW: { label: 'New', color: 'bg-blue-100 text-blue-800' },
  CONTACTED: { label: 'Contacted', color: 'bg-yellow-100 text-yellow-800' },
  QUALIFIED: { label: 'Qualified', color: 'bg-green-100 text-green-800' },
  PROPOSAL: { label: 'Proposal', color: 'bg-indigo-100 text-indigo-800' },
  NEGOTIATION: { label: 'Negotiation', color: 'bg-orange-100 text-orange-800' },
  CONVERTED: { label: 'Converted', color: 'bg-purple-100 text-purple-800' },
  WON: { label: 'Won', color: 'bg-emerald-100 text-emerald-800' },
  LOST: { label: 'Lost', color: 'bg-red-100 text-red-800' },
};

export default function CRMPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('contacts');
  const [_leads, setLeads] = useState<CRMLead[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Dialog states
  const [isLeadCreateOpen, setIsLeadCreateOpen] = useState(false);
  const [isLeadEditOpen, setIsLeadEditOpen] = useState(false);
  const [isLeadDeleteOpen, setIsLeadDeleteOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<CRMLead | null>(null);

  // Form state
  const [leadFormData, setLeadFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: LeadStatus.NEW,
    source: LeadSource.OTHER,
    notes: '',
  });

  // Load data
  useEffect(() => {
    setLeads(crmService.getAll());
    // Opportunities would be loaded from a separate service
    setOpportunities(mockOpportunities as Opportunity[]);
  }, [refreshKey]);

  const customers = mockContacts.filter((c) => c.type === ContactType.CUSTOMER);
  const filteredCustomers = customers.filter(
    (c) =>
      c.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const wonOpportunities = opportunities.filter((o) => o.status === OpportunityStatus.CLOSED_WON);
  const wonValue = wonOpportunities.reduce((sum, o) => sum + (o.value || 0), 0);

  const handleLeadCreate = useCallback(() => {
    crmService.create({
      ...leadFormData,
      tenantId: 'tenant-1',
      createdBy: 'user-1',
    } as Omit<CRMLead, 'id' | 'createdAt' | 'updatedAt'>);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsLeadCreateOpen(false);
    setLeadFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: LeadStatus.NEW,
      source: LeadSource.OTHER,
      notes: '',
    });
  }, [leadFormData]);

  const handleLeadEdit = useCallback(() => {
    if (!selectedLead) return;
    crmService.update(selectedLead.id, leadFormData);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsLeadEditOpen(false);
    setSelectedLead(null);
  }, [leadFormData, selectedLead]);

  const handleLeadDelete = useCallback(() => {
    if (!selectedLead) return;
    crmService.delete(selectedLead.id);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsLeadDeleteOpen(false);
    setSelectedLead(null);
  }, [selectedLead]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CRM</h1>
          <p className="text-sm text-gray-500">Manage customers, leads, and opportunities</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isLeadCreateOpen} onOpenChange={setIsLeadCreateOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add Lead
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Lead</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="lead-name">Name *</Label>
                  <Input
                    id="lead-name"
                    value={leadFormData.name}
                    onChange={(e) => setLeadFormData({ ...leadFormData, name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lead-email">Email</Label>
                    <Input
                      id="lead-email"
                      type="email"
                      value={leadFormData.email}
                      onChange={(e) => setLeadFormData({ ...leadFormData, email: e.target.value })}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lead-phone">Phone</Label>
                    <Input
                      id="lead-phone"
                      value={leadFormData.phone}
                      onChange={(e) => setLeadFormData({ ...leadFormData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="lead-company">Company</Label>
                  <Input
                    id="lead-company"
                    value={leadFormData.company}
                    onChange={(e) => setLeadFormData({ ...leadFormData, company: e.target.value })}
                    placeholder="Company Name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lead-status">Status</Label>
                    <Select
                      value={leadFormData.status}
                      onValueChange={(v) => setLeadFormData({ ...leadFormData, status: v as LeadStatus })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(LeadStatus).map((s) => (
                          <SelectItem key={s} value={s}>{leadStatusConfig[s].label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="lead-source">Source</Label>
                    <Input
                      id="lead-source"
                      value={leadFormData.source}
                      onChange={(e) => setLeadFormData({ ...leadFormData, source: e.target.value as LeadSource })}
                      placeholder="e.g., Website, Referral"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="lead-notes">Notes</Label>
                  <Input
                    id="lead-notes"
                    value={leadFormData.notes}
                    onChange={(e) => setLeadFormData({ ...leadFormData, notes: e.target.value })}
                    placeholder="Additional notes..."
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleLeadCreate} className="bg-blue-600 hover:bg-blue-700">Add Lead</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            New Opportunity
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Opportunities</p>
                <p className="text-2xl font-bold text-yellow-600">{opportunities.length}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <TrendingUp className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pipeline Value</p>
                <p className="text-2xl font-bold text-green-600">{opportunities.filter((o) => o.status === OpportunityStatus.CLOSED_WON).length}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Briefcase className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Won Deals</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(wonValue)}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Star className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="contacts">Customers & Leads</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="interactions">Interactions</TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search customers and leads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCustomers.map((contact) => (
              <Card key={contact.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-lg font-semibold text-blue-600">
                          {contact.displayName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{contact.displayName}</p>
                        {contact.companyName && (
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {contact.companyName}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant={contact?.leadScore && contact?.leadScore > 70 ? 'default' : 'secondary'} className="text-xs">
                      Score: {contact.leadScore || 0}
                    </Badge>
                  </div>

                  <div className="mt-4 space-y-2">
                    {contact.email && (
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        {contact.email}
                      </p>
                    )}
                    {contact.phone && (
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {contact.phone}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-gray-500">Total Invoiced:</span>
                      <span className="font-medium ml-1">{formatCurrency(contact.totalInvoiced || 0)}</span>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">Opportunity</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Customer</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Expected Close</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Value</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Probability</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {mockOpportunities.map((opp) => (
                      <tr key={opp.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{opp.name}</p>
                          <p className="text-xs text-gray-500">{opp.source}</p>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {mockContacts.find((c) => c.id === opp?.customerId)?.displayName}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {opp.expectedCloseDate}
                        </td>
                        <td className="py-3 px-4 text-right font-medium">
                          {formatCurrency(opp.value)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${opp.probability}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">{opp.probability}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${opportunityStatusConfig[opp.status].color}`}
                          >
                            {opportunityStatusConfig[opp.status].label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Interactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockInteractions.map((interaction) => (
                  <div
                    key={interaction.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      {interaction.type === 'CALL' ? (
                        <Phone className="w-4 h-4 text-blue-600" />
                      ) : interaction.type === 'EMAIL' ? (
                        <Mail className="w-4 h-4 text-green-600" />
                      ) : interaction.type === 'MEETING' ? (
                        <Calendar className="w-4 h-4 text-purple-600" />
                      ) : (
                        <MessageSquare className="w-4 h-4 text-yellow-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900">
                          {mockContacts.find((c) => c.id === interaction.contactId)?.displayName}
                        </p>
                        <Badge variant="outline">{interaction.type}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{interaction.subject}</p>
                      {interaction.notes && (
                        <p className="text-sm text-gray-500 mt-1">{interaction.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Lead Edit Dialog */}
      <Dialog open={isLeadEditOpen} onOpenChange={setIsLeadEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-lead-name">Name</Label>
              <Input
                id="edit-lead-name"
                value={leadFormData.name}
                onChange={(e) => setLeadFormData({ ...leadFormData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-lead-email">Email</Label>
                <Input
                  id="edit-lead-email"
                  type="email"
                  value={leadFormData.email}
                  onChange={(e) => setLeadFormData({ ...leadFormData, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-lead-phone">Phone</Label>
                <Input
                  id="edit-lead-phone"
                  value={leadFormData.phone}
                  onChange={(e) => setLeadFormData({ ...leadFormData, phone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-lead-company">Company</Label>
              <Input
                id="edit-lead-company"
                value={leadFormData.company}
                onChange={(e) => setLeadFormData({ ...leadFormData, company: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-lead-status">Status</Label>
              <Select
                value={leadFormData.status}
                onValueChange={(v) => setLeadFormData({ ...leadFormData, status: v as LeadStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(LeadStatus).map((s) => (
                    <SelectItem key={s} value={s}>{leadStatusConfig[s].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleLeadEdit} className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lead Delete Confirmation Dialog */}
      <Dialog open={isLeadDeleteOpen} onOpenChange={setIsLeadDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Lead</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to delete lead <strong>{selectedLead?.name}</strong>? This action cannot be undone.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleLeadDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
