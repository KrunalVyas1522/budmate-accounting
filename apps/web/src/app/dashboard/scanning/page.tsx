'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Upload,
  Camera,
  FileText,
  Image,
  Scan,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Trash2,
  FileImage,
  RefreshCw,
  Receipt,
} from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { mockOcrDocuments } from '@/lib/mock-data';
import { OcrStatus, OcrDocumentType } from '@/types';

const statusConfig: Record<OcrStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="w-4 h-4" /> },
  PROCESSING: { label: 'Processing', color: 'bg-blue-100 text-blue-800', icon: <RefreshCw className="w-4 h-4" /> },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-800', icon: <CheckCircle2 className="w-4 h-4" /> },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-800', icon: <XCircle className="w-4 h-4" /> },
  VERIFIED: { label: 'Verified', color: 'bg-purple-100 text-purple-800', icon: <CheckCircle2 className="w-4 h-4" /> },
};

const documentTypeConfig: Record<OcrDocumentType, { label: string; icon: React.ReactNode }> = {
  INVOICE: { label: 'Invoice', icon: <FileText className="w-4 h-4" /> },
  RECEIPT: { label: 'Receipt', icon: <FileText className="w-4 h-4" /> },
  BILL: { label: 'Bill', icon: <FileText className="w-4 h-4" /> },
  EXPENSE: { label: 'Expense', icon: <FileText className="w-4 h-4" /> },
  PURCHASE_ORDER: { label: 'Purchase Order', icon: <FileText className="w-4 h-4" /> },
  OTHER: { label: 'Other', icon: <FileImage className="w-4 h-4" /> },
};

export default function ScanningPage() {
  const [activeTab, setActiveTab] = useState('upload');
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // Handle file upload logic here
  }, []);

  const completedCount = mockOcrDocuments.filter((d) => d.status === OcrStatus.COMPLETED || d.status === OcrStatus.VERIFIED).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Scanning & OCR</h1>
          <p className="text-sm text-gray-500">Upload and process documents using AI</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Documents</p>
                <p className="text-2xl font-bold text-gray-900">{mockOcrDocuments.length}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Processed</p>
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
                  {mockOcrDocuments.filter((d) => d.status === OcrStatus.PENDING).length}
                </p>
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
                <p className="text-sm text-gray-500">This Month</p>
                <p className="text-2xl font-bold text-gray-900">24</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Scan className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="processed">Processed</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardContent className="p-8">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Drop files here</h3>
                <p className="text-sm text-gray-500 mt-2">or click to browse from your computer</p>
                <p className="text-xs text-gray-400 mt-4">Supports: PDF, JPG, PNG (Max 10MB)</p>
                <div className="flex justify-center gap-4 mt-6">
                  <Button variant="outline">
                    <Camera className="w-4 h-4 mr-2" />
                    Use Camera
                  </Button>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Upload className="w-4 h-4 mr-2" />
                    Browse Files
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FileText className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Invoice</p>
                    <p className="text-sm text-gray-500">Scan customer invoices</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Receipt className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Receipt</p>
                    <p className="text-sm text-gray-500">Scan expense receipts</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Image className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Other Documents</p>
                    <p className="text-sm text-gray-500">Bills, POs, and more</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium">Document</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium">Uploaded</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Status</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Confidence</th>
                      <th className="text-center py-3 px-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {mockOcrDocuments.map((doc) => (
                      <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-100 rounded">
                              <FileImage className="w-5 h-5 text-gray-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{doc.fileName}</p>
                              <p className="text-xs text-gray-500">{(doc.fileSize / 1024).toFixed(1)} KB</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 text-sm">
                            {documentTypeConfig[doc.documentType].icon}
                            {documentTypeConfig[doc.documentType].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm">{formatDate(doc.uploadedAt)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig[doc.status].color}`}
                          >
                            {statusConfig[doc.status].icon}
                            {statusConfig[doc.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {doc.confidenceScore ? (
                            <span
                              className={`text-sm font-medium ${
                                doc.confidenceScore > 0.8
                                  ? 'text-green-600'
                                  : doc.confidenceScore > 0.6
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {(doc.confidenceScore * 100).toFixed(0)}%
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="sm">
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="w-4 h-4" />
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

        <TabsContent value="processed" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockOcrDocuments
              .filter((d) => d.status === OcrStatus.COMPLETED || d.status === OcrStatus.VERIFIED)
              .map((doc) => (
                <Card key={doc.id}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{(doc?.extractedData?.vendorName as string) || 'Unknown Vendor'}</p>
                          <p className="text-sm text-gray-500">
                            {documentTypeConfig[doc.documentType].label} • {formatDate(doc.processedAt || doc.uploadedAt)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">
                        {(doc.confidenceScore || 0) * 100}% match
                      </Badge>
                    </div>

                    {!!doc.extractedData && Object.keys(doc.extractedData).length > 0 && (
                      <div className="mt-4 space-y-2 text-sm">
                        {(doc.extractedData.invoiceNumber as string) && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Invoice #:</span>
                            <span className="font-medium">{doc.extractedData.invoiceNumber as string}</span>
                          </div>
                        )}
                        {(doc.extractedData.invoiceDate as string) && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Date:</span>
                            <span>{doc.extractedData.invoiceDate as string}</span>
                          </div>
                        )}
                        {(doc.extractedData.totalAmount as number) && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Amount:</span>
                            <span className="font-medium text-green-600">
                              {formatCurrency(doc.extractedData.totalAmount as number)}
                            </span>
                          </div>
                        )}
                        {(doc.extractedData.gstin as string) && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">GSTIN:</span>
                            <span>{doc.extractedData.gstin as string}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <FileText className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
