'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  // Calendar,
  FileText,
  Download,
  MoreHorizontal,
  TrendingUp,
  IndianRupee,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { mockGstReturns, mockComplianceAlerts } from '@/lib/mock-data';
import { GstReturnType, GstReturnStatus } from '@/types';

const returnTypeConfig: Record<GstReturnType, { label: string; shortCode: string }> = {
  GSTR1: { label: 'GSTR-1 (Outward Supplies)', shortCode: 'GSTR-1' },
  GSTR3B: { label: 'GSTR-3B (Monthly Return)', shortCode: 'GSTR-3B' },
  GSTR9: { label: 'GSTR-9 (Annual Return)', shortCode: 'GSTR-9' },
  GSTR4: { label: 'GSTR-4 (Quarterly Return)', shortCode: 'GSTR-4' },
  GSTR9C: { label: 'GSTR-9C (Reconciliation)', shortCode: 'GSTR-9C' },
  CMP08: { label: 'CMP-08 (Composition)', shortCode: 'CMP-08' },
  IFF: { label: 'IFF (Invoice Furnishing)', shortCode: 'IFF' },
  QRMP: { label: 'QRMP (Quarterly)', shortCode: 'QRMP' },
};

const statusConfig: Record<GstReturnStatus, { label: string; color: string; icon: React.ReactNode }> = {
  NOT_FILED: { label: 'Not Filed', color: 'bg-gray-100 text-gray-800', icon: <FileText className="w-4 h-4" /> },
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="w-4 h-4" /> },
  FILE_UPLOADED: { label: 'Uploaded', color: 'bg-purple-100 text-purple-800', icon: <FileText className="w-4 h-4" /> },
  FILED: { label: 'Filed', color: 'bg-blue-100 text-blue-800', icon: <FileText className="w-4 h-4" /> },
  PAID: { label: 'Paid', color: 'bg-green-100 text-green-800', icon: <CheckCircle2 className="w-4 h-4" /> },
  OVERDUE: { label: 'Overdue', color: 'bg-red-100 text-red-800', icon: <AlertTriangle className="w-4 h-4" /> },
  ERROR: { label: 'Error', color: 'bg-red-100 text-red-800', icon: <AlertTriangle className="w-4 h-4" /> },
};

export default function CompliancePage() {
  const [activeTab, setActiveTab] = useState('returns');

  const totalTaxLiability = mockGstReturns.reduce((sum, r) => sum + r.totalTaxLiability, 0);
  const totalITC = mockGstReturns.reduce((sum, r) => sum + r.totalITC, 0);
  const pendingReturns = mockGstReturns.filter((r) => r.status === GstReturnStatus.PENDING).length;
  const overdueReturns = mockGstReturns.filter((r) => r.status === GstReturnStatus.OVERDUE).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compliance & GST Filing</h1>
          <p className="text-sm text-gray-500">Manage GST returns and compliance requirements</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <FileCheck className="w-4 h-4 mr-2" />
          File New Return
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tax Liability</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalTaxLiability)}</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <IndianRupee className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Input Tax Credit</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totalITC)}</p>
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
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingReturns}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{overdueReturns}</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="returns">GST Returns</TabsTrigger>
          <TabsTrigger value="alerts">Compliance Alerts</TabsTrigger>
          <TabsTrigger value="history">Filing History</TabsTrigger>
        </TabsList>

        <TabsContent value="returns" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">Return Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Period</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Due Date</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">Tax Liability</th>
                      <th className="text-right py-3 px-4 text-sm font-medium">ITC Available</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {mockGstReturns.map((returnItem) => (
                      <tr key={returnItem.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{returnTypeConfig[returnItem.returnType].shortCode}</p>
                          <p className="text-xs text-gray-500">{returnTypeConfig[returnItem.returnType].label}</p>
                        </td>
                        <td className="py-3 px-4 text-sm">{returnItem.period}</td>
                        <td className="py-3 px-4 text-sm">{formatDate(returnItem.dueDate)}</td>
                        <td className="py-3 px-4 text-right font-medium">
                          {formatCurrency(returnItem.totalTaxLiability)}
                        </td>
                        <td className="py-3 px-4 text-right text-green-600">
                          {formatCurrency(returnItem.totalITC)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig[returnItem.status].color}`}
                          >
                            {statusConfig[returnItem.status].icon}
                            {statusConfig[returnItem.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockComplianceAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${
                    alert.severity === 'CRITICAL'
                      ? 'border-red-200 bg-red-50'
                      : alert.severity === 'WARNING'
                      ? 'border-yellow-200 bg-yellow-50'
                      : 'border-blue-200 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {alert.severity === 'CRITICAL' ? (
                      <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                    ) : alert.severity === 'WARNING' ? (
                      <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                    ) : (
                      <FileCheck className="w-5 h-5 text-blue-600 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{alert.title}</p>
                        <Badge
                          variant={
                            alert.severity === 'CRITICAL'
                              ? 'destructive'
                              : alert.severity === 'WARNING'
                              ? 'default'
                              : 'secondary'
                          }
                          className="text-xs"
                        >
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                      {alert.dueDate && (
                        <p className="text-xs text-gray-500 mt-2">
                          Due by: {formatDate(alert.dueDate)}
                        </p>
                      )}
                    </div>
                    <Button size="sm" variant={alert.severity === 'CRITICAL' ? 'destructive' : 'outline'}>
                      {alert.severity === 'CRITICAL' ? 'Act Now' : 'View'}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Filing History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockGstReturns
                  .filter((r) => r.status === GstReturnStatus.PAID)
                  .map((returnItem) => (
                    <div
                      key={returnItem.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {returnTypeConfig[returnItem.returnType].shortCode} - {returnItem.period}
                          </p>
                          <p className="text-sm text-gray-500">
                            Filed on {returnItem.filedDate ? formatDate(returnItem.filedDate) : '-'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(returnItem.taxPaid)}</p>
                          <p className="text-xs text-gray-500">Tax Paid</p>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
