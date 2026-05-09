'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Search,
  Users,
  IndianRupee,
  Calendar,
  FileText,
  CheckCircle2,
  Edit,
  Trash2,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { employeeService, mockPayslips } from '@/lib/mock-data-service';
import { Employee, EmployeeStatus, PayslipStatus } from '@/types';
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

const employeeStatusConfig: Record<EmployeeStatus, { label: string; color: string }> = {
  ACTIVE: { label: 'Active', color: 'bg-green-100 text-green-800' },
  INACTIVE: { label: 'Inactive', color: 'bg-gray-100 text-gray-800' },
  ON_LEAVE: { label: 'On Leave', color: 'bg-yellow-100 text-yellow-800' },
  TERMINATED: { label: 'Terminated', color: 'bg-red-100 text-red-800' },
};

const payslipStatusConfig: Record<PayslipStatus, { label: string; color: string }> = {
  DRAFT: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  GENERATED: { label: 'Generated', color: 'bg-blue-100 text-blue-800' },
  PAID: { label: 'Paid', color: 'bg-green-100 text-green-800' },
};

export default function PayrollPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('employees');
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Dialog states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    employeeCode: '',
    department: '',
    designation: '',
    phone: '',
    basicSalary: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: EmployeeStatus.ACTIVE,
    pan: '',
  });

  // Load employees
  useEffect(() => {
    setEmployees(employeeService.getAll());
  }, []);

  const refreshEmployees = () => setEmployees(employeeService.getAll());

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalMonthlyPayroll = employees.reduce(
    (sum, emp) =>
      sum +
      emp.basicSalary +
      Object.values(emp.allowances).reduce((a, b) => a + (b || 0), 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payroll</h1>
          <p className="text-sm text-gray-500">Manage employees and salary processing</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            Process Payroll
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="code">Employee Code *</Label>
                    <Input
                      id="code"
                      value={formData.employeeCode}
                      onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                      placeholder="EMP-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      placeholder="e.g., Engineering"
                    />
                  </div>
                  <div>
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      placeholder="e.g., Developer"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="salary">Basic Salary</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={formData.basicSalary}
                      onChange={(e) => setFormData({ ...formData, basicSalary: e.target.value })}
                      placeholder="50000"
                    />
                  </div>
                  <div>
                    <Label htmlFor="joining-date">Joining Date</Label>
                    <Input
                      id="joining-date"
                      type="date"
                      value={formData.joiningDate}
                      onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(v) => setFormData({ ...formData, status: v as EmployeeStatus })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(EmployeeStatus).map((s) => (
                          <SelectItem key={s} value={s}>{employeeStatusConfig[s].label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="pan">PAN</Label>
                    <Input
                      id="pan"
                      value={formData.pan}
                      onChange={(e) => setFormData({ ...formData, pan: e.target.value })}
                      placeholder="ABCDE1234F"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={() => {
                  const newEmployee = {
                    ...formData,
                    basicSalary: parseFloat(formData.basicSalary || '0'),
                    allowances: {},
                    deductions: {},
                    tenantId: 'tenant-1',
                  };
                  employeeService.create(newEmployee);
                  refreshEmployees();
                  setIsCreateOpen(false);
                  setFormData({
                    fullName: '',
                    email: '',
                    employeeCode: '',
                    department: '',
                    designation: '',
                    phone: '',
                    basicSalary: '',
                    joiningDate: new Date().toISOString().split('T')[0],
                    status: EmployeeStatus.ACTIVE,
                    pan: '',
                  });
                }} className="bg-blue-600 hover:bg-blue-700">Add Employee</Button>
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
                <p className="text-sm text-gray-500">Total Employees</p>
                <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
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
                <p className="text-sm text-gray-500">Active Employees</p>
                <p className="text-2xl font-bold text-green-600">
                  {employees.filter((e) => e.status === EmployeeStatus.ACTIVE).length}
                </p>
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
                <p className="text-sm text-gray-500">Monthly Payroll</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalMonthlyPayroll)}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <IndianRupee className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Payslips (June)</p>
                <p className="text-2xl font-bold text-gray-900">{mockPayslips.length}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <FileText className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="payslips">Payslips</TabsTrigger>
        </TabsList>

        <TabsContent value="employees" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search employees..."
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
                      <th className="text-left py-3 px-4 text-sm font-medium">Employee</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Code</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Department</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Designation</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Basic Salary</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{emp.fullName}</p>
                          <p className="text-xs text-gray-500">{emp.email}</p>
                        </td>
                        <td className="py-3 px-4 text-sm">{emp.employeeCode}</td>
                        <td className="py-3 px-4 text-sm">{emp.department}</td>
                        <td className="py-3 px-4 text-sm">{emp.designation}</td>
                        <td className="py-3 px-4 text-right font-medium">
                          {formatCurrency(emp.basicSalary)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${employeeStatusConfig[emp.status].color}`}
                          >
                            {employeeStatusConfig[emp.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="sm" onClick={() => {
                              setSelectedEmployee(emp);
                              setFormData({
                                fullName: emp.fullName,
                                email: emp.email,
                                employeeCode: emp.employeeCode,
                                department: emp.department,
                                designation: emp.designation,
                                phone: emp.phone || '',
                                basicSalary: emp.basicSalary.toString(),
                                joiningDate: emp.joiningDate,
                                status: emp.status,
                                pan: emp.pan,
                              });
                              setIsEditOpen(true);
                            }}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => {
                              setSelectedEmployee(emp);
                              setIsDeleteOpen(true);
                            }}>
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

        <TabsContent value="payslips" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">Payslip #</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Employee</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Month</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Gross Salary</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Deductions</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Net Salary</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {mockPayslips.map((payslip) => (
                      <tr key={payslip.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-blue-600">{payslip.payslipNumber}</p>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {employees.find((e) => e.id === payslip.employeeId)?.fullName}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {new Date(payslip.year, payslip.month - 1).toLocaleString('default', {
                            month: 'long',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-4 text-right">{formatCurrency(payslip.grossSalary)}</td>
                        <td className="py-3 px-4 text-right text-red-600">
                          -{formatCurrency(payslip.totalDeductions)}
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-green-600">
                          {formatCurrency(payslip.netSalary)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${payslipStatusConfig[payslip.status].color}`}
                          >
                            {payslipStatusConfig[payslip.status].label}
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
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-code">Employee Code</Label>
                <Input
                  id="edit-code"
                  value={formData.employeeCode}
                  onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-department">Department</Label>
                <Input
                  id="edit-department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-designation">Designation</Label>
                <Input
                  id="edit-designation"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-salary">Basic Salary</Label>
                <Input
                  id="edit-salary"
                  type="number"
                  value={formData.basicSalary}
                  onChange={(e) => setFormData({ ...formData, basicSalary: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as EmployeeStatus })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(EmployeeStatus).map((s) => (
                      <SelectItem key={s} value={s}>{employeeStatusConfig[s].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={() => {
              if (!selectedEmployee) return;
              employeeService.update(selectedEmployee.id, {
                ...formData,
                basicSalary: parseFloat(formData.basicSalary || '0'),
              });
              refreshEmployees();
              setIsEditOpen(false);
              setSelectedEmployee(null);
            }} className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Employee</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            Are you sure you want to delete employee <strong>{selectedEmployee?.fullName}</strong>? This action cannot be undone.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={() => {
              if (!selectedEmployee) return;
              employeeService.delete(selectedEmployee.id);
              refreshEmployees();
              setIsDeleteOpen(false);
              setSelectedEmployee(null);
            }}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
