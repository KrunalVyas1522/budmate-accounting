'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText,
  BarChart3,
  PieChart,
  TrendingUp,
  Download,
  Calendar,
  Plus,
  Search,
  Save,
  MoreHorizontal,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { mockSavedReports, mockContacts, mockInvoices } from '@/lib/mock-data';
import { PaymentStatus, ReportType } from '@/types';

const reportTypeConfig: Record<ReportType, { label: string; icon: React.ReactNode; color: string }> = {
  [ReportType.SALES_SUMMARY]: { label: 'Sales Report', icon: <TrendingUp className="w-4 h-4" />, color: 'bg-green-100 text-green-800' },
  [ReportType.EXPENSE_SUMMARY]: { label: 'Expense Report', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-blue-100 text-blue-800' },
  [ReportType.PROFIT_LOSS]: { label: 'Profit & Loss Report', icon: <PieChart className="w-4 h-4" />, color: 'bg-red-100 text-red-800' },
  [ReportType.BALANCE_SHEET]: { label: 'Balance Sheet', icon: <FileText className="w-4 h-4" />, color: 'bg-purple-100 text-purple-800' },
  [ReportType.GST_REPORT]: { label: 'GST Report', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-yellow-100 text-yellow-800' },
  [ReportType.AGING_REPORT]: { label: 'Aging Report', icon: <PieChart className="w-4 h-4" />, color: 'bg-pink-100 text-pink-800' },
  [ReportType.CUSTOMER_STATEMENT]: { label: 'Customer Statement', icon: <FileText className="w-4 h-4" />, color: 'bg-gray-100 text-gray-800' },
  [ReportType.VENDOR_STATEMENT]: { label: 'Vendor Statement', icon: <FileText className="w-4 h-4" />, color: 'bg-gray-100 text-gray-800' },
  [ReportType.PURCHASES]: { label: 'Purchases Report', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-orange-100 text-orange-800' },
  [ReportType.EXPENSES]: { label: 'Expenses Report', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-red-100 text-red-800' },
  [ReportType.GST]: { label: 'GST Report', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-yellow-100 text-yellow-800' },
  [ReportType.INVENTORY]: { label: 'Inventory Report', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-green-100 text-green-800' },
};

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const filteredReports = mockSavedReports.filter(
    (report) =>
      report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report?.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const salesData = {
    totalSales: mockInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
    totalPaid: mockInvoices
      .filter((inv) => inv?.paymentStatus === PaymentStatus.COMPLETED)
      .reduce((sum, inv) => sum + (inv?.totalPaid || 0), 0),
    totalOutstanding: mockInvoices
      .filter((inv) => inv.balanceDue > 0)
      .reduce((sum, inv) => sum + inv.balanceDue, 0),
    customerCount: mockContacts.filter((c) => c.type === 'CUSTOMER').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-500">View insights and generate custom reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Save className="w-4 h-4 mr-2" />
            Save Report
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            New Report
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Sales (YTD)</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(salesData.totalSales)}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Amount Received</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(salesData.totalPaid)}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Outstanding</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(salesData.totalOutstanding)}</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <PieChart className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{salesData.customerCount}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="saved">Saved Reports</TabsTrigger>
          <TabsTrigger value="custom">Custom Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Revenue Overview</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Calendar className="w-4 h-4 mr-2" />
                  Last 30 Days
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-end justify-between gap-2 px-4">
                {[65, 45, 80, 55, 90, 70, 85, 60, 75, 95, 50, 88].map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 bg-blue-500 rounded-t-md hover:bg-blue-600 transition-colors"
                    style={{ height: `${height}%` }}
                    title={`Month ${index + 1}`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-4 px-4 text-sm text-gray-500">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Sales by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { label: 'Products', value: 45000, color: 'bg-blue-500' },
                    { label: 'Services', value: 32000, color: 'bg-green-500' },
                    { label: 'Consulting', value: 18000, color: 'bg-yellow-500' },
                    { label: 'Other', value: 8000, color: 'bg-gray-500' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-4">
                      <div className="w-24 text-sm">{item.label}</div>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full`}
                          style={{ width: `${(item.value / 45000) * 100}%` }}
                        />
                      </div>
                      <div className="w-24 text-right text-sm font-medium">
                        {formatCurrency(item.value)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockInvoices
                    .reduce((acc, inv) => {
                      const existing = acc.find((a) => a.customerName === inv.customerSnapshot.displayName);
                      if (existing) {
                        existing.amount += inv.totalAmount;
                      } else {
                        acc.push({
                          customerName: inv.customerSnapshot.displayName,
                          amount: inv.totalAmount,
                        });
                      }
                      return acc;
                    }, [] as { customerName: string; amount: number }[])
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 5)
                    .map((customer, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium">{customer.customerName}</span>
                        </div>
                        <span className="text-sm font-medium">{formatCurrency(customer.amount)}</span>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="saved" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search saved reports..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReports.map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${reportTypeConfig[report.reportType].color}`}>
                        {reportTypeConfig[report.reportType].icon}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{report.name}</p>
                        <p className="text-xs text-gray-500">{reportTypeConfig[report.reportType].label}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>

                  <p className="text-sm text-gray-600 mt-3">{report.description}</p>

                  <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm text-gray-500">
                    <span>Last run: {report.lastRunAt ? formatDate(report.lastRunAt) : 'Never'}</span>
                    <div className="flex gap-2">
                      {report.isScheduled && <Badge variant="outline">Scheduled</Badge>}
                      {/* {report.isDefault && <Badge variant="default">Default</Badge>} */}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <FileText className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create Custom Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Report Type</label>
                  <select className="w-full p-2 border rounded-md">
                    <option>Sales Report</option>
                    <option>Purchase Report</option>
                    <option>Expense Report</option>
                    <option>GST Report</option>
                    <option>Customer Report</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date Range</label>
                  <select className="w-full p-2 border rounded-md">
                    <option>This Month</option>
                    <option>Last Month</option>
                    <option>This Quarter</option>
                    <option>This Year</option>
                    <option>Custom Range</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Group By</label>
                  <select className="w-full p-2 border rounded-md">
                    <option>Date</option>
                    <option>Customer</option>
                    <option>Product</option>
                    <option>Category</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Format</label>
                  <select className="w-full p-2 border rounded-md">
                    <option>PDF</option>
                    <option>Excel</option>
                    <option>CSV</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline">Preview</Button>
                <Button className="bg-blue-600 hover:bg-blue-700">Generate Report</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
