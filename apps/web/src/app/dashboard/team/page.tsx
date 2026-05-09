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
  Shield,
  UserCheck,
  UserX,
  Mail,
  Key,
  Edit,
  Trash2,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { teamService, notifyListeners } from '@/lib/mock-data-service';
import { mockTeamMembers } from '@/lib/mock-data';
import { TeamMember, UserRole, UserStatus } from '@/types';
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

const roleConfig: Record<UserRole, { label: string; color: string }> = {
  ADMIN: { label: 'Admin', color: 'bg-red-100 text-red-800' },
  OWNER: { label: 'Owner', color: 'bg-purple-100 text-purple-800' },
  ACCOUNTANT: { label: 'Accountant', color: 'bg-blue-100 text-blue-800' },
  SALES: { label: 'Sales', color: 'bg-green-100 text-green-800' },
  VIEWER: { label: 'Viewer', color: 'bg-gray-100 text-gray-800' },
  [UserRole.CUSTOMER]: {
    label: '',
    color: ''
  },
  [UserRole.AGENCY]: {
    label: '',
    color: ''
  },
  [UserRole.MANAGER]: {
    label: '',
    color: ''
  }
};

const statusConfig: Record<UserStatus, { label: string; color: string }> = {
  ACTIVE: { label: 'Active', color: 'bg-green-100 text-green-800' },
  INACTIVE: { label: 'Inactive', color: 'bg-gray-100 text-gray-800' },
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  SUSPENDED: { label: 'Suspended', color: 'bg-red-100 text-red-800' },
};

export default function TeamPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('members');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Dialog states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    user: { fullName: '', email: '' },
    role: UserRole.VIEWER,
    status: UserStatus.ACTIVE,
  });

  // Load members
  useEffect(() => {
    setMembers(teamService.getAll());
  }, [refreshKey]);

  const filteredMembers = members.filter(
    (member) =>
      member?.user?.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member?.user?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeMembers = members.filter((m) => m.status === UserStatus.ACTIVE).length;
  const pendingInvites = members.filter((m) => m.status === UserStatus.PENDING).length;

  const handleCreate = useCallback(() => {
    teamService.create({
      ...formData,
      tenantId: 'tenant-1',
      invitedBy: 'user-1',
      userId: `user-${Date.now()}`,
    } as unknown as Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsCreateOpen(false);
    setFormData({
      user: { fullName: '', email: '' },
      role: UserRole.VIEWER,
      status: UserStatus.ACTIVE,
    });
  }, [formData]);

  const handleEdit = useCallback(() => {
    if (!selectedMember) return;
    teamService.update(selectedMember.id, formData as any);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsEditOpen(false);
    setSelectedMember(null);
  }, [formData, selectedMember]);

  const handleDelete = useCallback(() => {
    if (!selectedMember) return;
    teamService.delete(selectedMember.id);
    notifyListeners();
    setRefreshKey((k) => k + 1);
    setIsDeleteOpen(false);
    setSelectedMember(null);
  }, [selectedMember]);

  const openEditDialog = (member: TeamMember) => {
    setSelectedMember(member);
    setFormData({
      user: { fullName: member.user?.fullName || '', email: member.user?.email || '' },
      role: member.role,
      status: member.status,
    });
    setIsEditOpen(true);
  };

  const openDeleteDialog = (member: TeamMember) => {
    setSelectedMember(member);
    setIsDeleteOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
          <p className="text-sm text-gray-500">Manage users and their access permissions</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="member-name">Full Name</Label>
                <Input
                  id="member-name"
                  value={formData.user.fullName}
                  onChange={(e) => setFormData({ ...formData, user: { ...formData.user, fullName: e.target.value } })}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <Label htmlFor="member-email">Email</Label>
                <Input
                  id="member-email"
                  type="email"
                  value={formData.user.email}
                  onChange={(e) => setFormData({ ...formData, user: { ...formData.user, email: e.target.value } })}
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <Label htmlFor="member-role">Role</Label>
                <Select
                  value={formData.role}
                  onValueChange={(v) => setFormData({ ...formData, role: v as UserRole })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(UserRole).map((r) => (
                      <SelectItem key={r} value={r}>{roleConfig[r].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">Send Invite</Button>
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
                <p className="text-sm text-gray-500">Total Members</p>
                <p className="text-2xl font-bold text-gray-900">{members.length}</p>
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
                <p className="text-sm text-gray-500">Active</p>
                <p className="text-2xl font-bold text-green-600">{activeMembers}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <UserCheck className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Invites</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingInvites}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <Mail className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Admins</p>
                <p className="text-2xl font-bold text-purple-600">
                  {mockTeamMembers.filter((m) => m.role === UserRole.ADMIN || m.role === UserRole.OWNER).length}
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="members">Team Members</TabsTrigger>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="invites">Pending Invites</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search team members..."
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
                      <th className="text-left py-3 px-4 text-sm font-medium">Member</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Role</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Joined</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-semibold text-blue-600">
                                {member?.user?.fullName?.charAt(0).toUpperCase() || 'User'}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{member.user?.fullName || 'Unknown'}</p>
                              <p className="text-sm text-gray-500">{member.user?.email || 'No email'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${roleConfig[member.role].color}`}
                          >
                            {roleConfig[member.role].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {member.joinedAt ? formatDate(member.joinedAt) : '-'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusConfig[member.status].color}`}
                          >
                            {statusConfig[member.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(member)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(member)}>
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

        <TabsContent value="roles" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(UserRole).map((role) => (
              <Card key={role}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Key className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{roleConfig[role].label}</p>
                        <p className="text-sm text-gray-500">
                          {role === UserRole.OWNER
                            ? 'Full access to all features and settings'
                            : role === UserRole.ADMIN
                            ? 'Can manage most features and users'
                            : role === UserRole.ACCOUNTANT
                            ? 'Can manage invoices, expenses, and reports'
                            : role === UserRole.SALES
                            ? 'Can manage customers and create invoices'
                            : 'View-only access to reports and data'}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {mockTeamMembers.filter((m) => m.role === role).length} users
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="invites" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Invitations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTeamMembers
                  .filter((m) => m.status === UserStatus.PENDING)
                  .map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                          <Mail className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{member.user?.email || 'Unknown'}</p>
                          <p className="text-sm text-gray-500">
                            Invited as {roleConfig[member.role].label}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          Resend
                        </Button>
                        <Button variant="ghost" size="sm">
                          <UserX className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                {mockTeamMembers.filter((m) => m.status === UserStatus.PENDING).length === 0 && (
                  <p className="text-center text-gray-500 py-8">No pending invitations</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Team Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-member-name">Full Name</Label>
              <Input
                id="edit-member-name"
                value={formData.user.fullName}
                onChange={(e) => setFormData({ ...formData, user: { ...formData.user, fullName: e.target.value } })}
              />
            </div>
            <div>
              <Label htmlFor="edit-member-email">Email</Label>
              <Input
                id="edit-member-email"
                type="email"
                value={formData.user.email}
                onChange={(e) => setFormData({ ...formData, user: { ...formData.user, email: e.target.value } })}
              />
            </div>
            <div>
              <Label htmlFor="edit-member-role">Role</Label>
              <Select
                value={formData.role}
                onValueChange={(v) => setFormData({ ...formData, role: v as UserRole })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(UserRole).map((r) => (
                    <SelectItem key={r} value={r}>{roleConfig[r].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-member-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as UserStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UserStatus.ACTIVE}>Active</SelectItem>
                  <SelectItem value={UserStatus.INACTIVE}>Inactive</SelectItem>
                  <SelectItem value={UserStatus.PENDING}>Pending</SelectItem>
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
            <DialogTitle>Remove Team Member</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to remove <strong>{selectedMember?.user?.fullName}</strong> from the team? This action cannot be undone.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete}>Remove</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
