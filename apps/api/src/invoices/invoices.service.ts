import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Invoice, InvoiceStatus, PaymentStatus, InvoiceItem, TaxBreakup, CustomerSnapshot } from '../database/entities/invoice.entity';
import { Contact } from '../database/entities/contact.entity';
import { Tenant } from '../database/entities/tenant.entity';
import { ContactsService } from '../contacts/contacts.service';

export interface CreateInvoiceData {
  tenantId: string;
  customerId: string;
  invoiceDate: Date;
  dueDate: Date;
  items: Omit<InvoiceItem, 'id'>[];
  discountAmount?: number;
  notes?: string;
  termsAndConditions?: string;
  createdBy: string;
}

export interface UpdateInvoiceData {
  customerId?: string;
  invoiceDate?: Date;
  dueDate?: Date;
  items?: Omit<InvoiceItem, 'id'>[];
  discountAmount?: number;
  notes?: string;
  termsAndConditions?: string;
  status?: InvoiceStatus;
  cancellationReason?: string;
}

export interface FindAllOptions {
  tenantId: string;
  status?: InvoiceStatus | InvoiceStatus[];
  customerId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  skip?: number;
  take?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    private readonly contactsService: ContactsService,
  ) {}

  async create(data: CreateInvoiceData): Promise<Invoice> {
    // Get customer details
    const customer = await this.contactsService.findById(
      data.customerId,
      data.tenantId,
    );

    // Get tenant settings for invoice numbering
    const tenant = await this.tenantRepository.findOne({
      where: { id: data.tenantId },
    });

    // Generate invoice number
    const invoiceNumber = await this.generateInvoiceNumber(
      data.tenantId,
      tenant?.settings?.invoice?.invoicePrefix || 'INV',
    );

    // Calculate totals and taxes
    const { calculatedItems, subtotal, totalTaxAmount, taxBreakup } =
      this.calculateInvoiceTotals(data.items, customer.billingState, tenant?.state);

    const totalAmount =
      subtotal + totalTaxAmount - (data.discountAmount || 0);

    // Create customer snapshot
    const customerSnapshot: CustomerSnapshot = {
      id: customer.id,
      displayName: customer.displayName,
      companyName: customer.companyName,
      gstin: customer.gstin,
      phone: customer.phone,
      email: customer.email,
      billingAddress: {
        line1: customer.billingLine1,
        line2: customer.billingLine2,
        city: customer.billingCity,
        state: customer.billingState,
        pincode: customer.billingPincode,
        country: customer.billingCountry || 'India',
      },
      shippingAddress: customer.shippingLine1
        ? {
            line1: customer.shippingLine1,
            line2: customer.shippingLine2,
            city: customer.shippingCity,
            state: customer.shippingState,
            pincode: customer.shippingPincode,
            country: customer.shippingCountry || 'India',
          }
        : undefined,
    };

    // Add IDs to items
    const itemsWithIds: InvoiceItem[] = calculatedItems.map((item, index) => ({
      ...item,
      id: `${invoiceNumber}-item-${index}`,
    }));

    const invoice = this.invoiceRepository.create({
      tenantId: data.tenantId,
      invoiceNumber,
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      customerId: data.customerId,
      customerSnapshot,
      items: itemsWithIds,
      subtotal,
      totalTaxAmount,
      totalAmount,
      discountAmount: data.discountAmount || 0,
      amountPaid: 0,
      balanceDue: totalAmount,
      taxBreakup,
      notes: data.notes,
      termsAndConditions:
        data.termsAndConditions ||
        tenant?.settings?.invoice?.termsAndConditions,
      status: InvoiceStatus.DRAFT,
      paymentStatus: PaymentStatus.PENDING,
      createdBy: data.createdBy,
    });

    return this.invoiceRepository.save(invoice);
  }

  async findAll(options: FindAllOptions): Promise<{
    data: Invoice[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      tenantId,
      status,
      customerId,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      search,
      skip = 0,
      take = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = options;

    const where: any = { tenantId };

    if (status) {
      if (Array.isArray(status)) {
        where.status = status;
      } else {
        where.status = status;
      }
    }

    if (customerId) {
      where.customerId = customerId;
    }

    if (dateFrom && dateTo) {
      where.invoiceDate = Between(dateFrom, dateTo);
    } else if (dateFrom) {
      where.invoiceDate = MoreThanOrEqual(dateFrom);
    } else if (dateTo) {
      where.invoiceDate = LessThanOrEqual(dateTo);
    }

    if (minAmount !== undefined && maxAmount !== undefined) {
      where.totalAmount = Between(minAmount, maxAmount);
    } else if (minAmount !== undefined) {
      where.totalAmount = MoreThanOrEqual(minAmount);
    } else if (maxAmount !== undefined) {
      where.totalAmount = LessThanOrEqual(maxAmount);
    }

    if (search) {
      where.invoiceNumber = Like(`%${search}%`);
    }

    const [data, total] = await this.invoiceRepository.findAndCount({
      where,
      skip,
      take,
      order: { [sortBy]: sortOrder },
      relations: ['customer'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, tenantId },
      relations: ['customer', 'creator'],
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }

  async findByInvoiceNumber(
    invoiceNumber: string,
    tenantId: string,
  ): Promise<Invoice | null> {
    return this.invoiceRepository.findOne({
      where: { invoiceNumber, tenantId },
      relations: ['customer'],
    });
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateInvoiceData,
    updatedBy: string,
  ): Promise<Invoice> {
    const invoice = await this.findById(id, tenantId);

    // Only DRAFT invoices can be fully edited
    if (invoice.status !== InvoiceStatus.DRAFT) {
      // Allow only notes and terms update for non-draft invoices
      if (
        data.items ||
        data.customerId ||
        data.invoiceDate ||
        data.discountAmount !== undefined
      ) {
        throw new BadRequestException(
          'Cannot modify invoice details after it has been sent. Only notes and terms can be updated.',
        );
      }
    }

    // If items are being updated, recalculate totals
    if (data.items && invoice.status === InvoiceStatus.DRAFT) {
      const customer = await this.contactsService.findById(
        data.customerId || invoice.customerId,
        tenantId,
      );

      const tenant = await this.tenantRepository.findOne({
        where: { id: tenantId },
      });

      const { calculatedItems, subtotal, totalTaxAmount, taxBreakup } =
        this.calculateInvoiceTotals(data.items, customer.billingState, tenant?.state);

      const totalAmount =
        subtotal + totalTaxAmount - (data.discountAmount || invoice.discountAmount || 0);

      // Update customer snapshot if customer changed
      let customerSnapshot = invoice.customerSnapshot;
      if (data.customerId && data.customerId !== invoice.customerId) {
        customerSnapshot = {
          id: customer.id,
          displayName: customer.displayName,
          companyName: customer.companyName,
          gstin: customer.gstin,
          phone: customer.phone,
          email: customer.email,
          billingAddress: {
            line1: customer.billingLine1,
            line2: customer.billingLine2,
            city: customer.billingCity,
            state: customer.billingState,
            pincode: customer.billingPincode,
            country: customer.billingCountry || 'India',
          },
          shippingAddress: customer.shippingLine1
            ? {
                line1: customer.shippingLine1,
                line2: customer.shippingLine2,
                city: customer.shippingCity,
                state: customer.shippingState,
                pincode: customer.shippingPincode,
                country: customer.shippingCountry || 'India',
              }
            : undefined,
        };
      }

      // Add IDs to items
      const itemsWithIds: InvoiceItem[] = calculatedItems.map((item, index) => ({
        ...item,
        id: `${invoice.invoiceNumber}-item-${index}`,
      }));

      await this.invoiceRepository.update(id, {
        ...data,
        customerId: data.customerId || invoice.customerId,
        customerSnapshot,
        items: itemsWithIds,
        subtotal,
        totalTaxAmount,
        totalAmount,
        balanceDue: totalAmount - invoice.amountPaid,
        taxBreakup,
        updatedBy,
      });
    } else {
      // Simple update without item changes
      await this.invoiceRepository.update(id, {
        ...data,
        updatedBy,
      });
    }

    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const invoice = await this.findById(id, tenantId);

    if (invoice.status === InvoiceStatus.DRAFT) {
      // Hard delete for draft invoices
      await this.invoiceRepository.remove(invoice);
    } else {
      // Soft delete (cancel) for sent invoices
      throw new ForbiddenException(
        'Sent invoices cannot be deleted, only cancelled. Use the cancel endpoint.',
      );
    }
  }

  async cancel(
    id: string,
    tenantId: string,
    cancellationReason: string,
    updatedBy: string,
  ): Promise<Invoice> {
    const invoice = await this.findById(id, tenantId);

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Invoice is already cancelled');
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException(
        'Paid invoices cannot be cancelled. Issue a credit note instead.',
      );
    }

    await this.invoiceRepository.update(id, {
      status: InvoiceStatus.CANCELLED,
      cancellationReason,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async markAsSent(
    id: string,
    tenantId: string,
    updatedBy: string,
  ): Promise<Invoice> {
    const invoice = await this.findById(id, tenantId);

    if (invoice.status !== InvoiceStatus.DRAFT) {
      throw new BadRequestException('Only draft invoices can be marked as sent');
    }

    await this.invoiceRepository.update(id, {
      status: InvoiceStatus.SENT,
      sentAt: new Date(),
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async recordPayment(
    id: string,
    tenantId: string,
    amount: number,
    updatedBy: string,
  ): Promise<Invoice> {
    const invoice = await this.findById(id, tenantId);

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot record payment on cancelled invoice');
    }

    const newAmountPaid = invoice.amountPaid + amount;

    if (newAmountPaid > invoice.totalAmount) {
      throw new BadRequestException(
        `Payment amount exceeds invoice total. Maximum allowed: ${invoice.balanceDue}`,
      );
    }

    const newBalanceDue = invoice.totalAmount - newAmountPaid;
    let paymentStatus: PaymentStatus;
    let status = invoice.status;

    if (newBalanceDue === 0) {
      paymentStatus = PaymentStatus.FULL;
      status = InvoiceStatus.PAID;
    } else {
      paymentStatus = PaymentStatus.PARTIAL;
      if (status === InvoiceStatus.SENT || status === InvoiceStatus.DRAFT) {
        status = InvoiceStatus.PARTIALLY_PAID;
      }
    }

    await this.invoiceRepository.update(id, {
      amountPaid: newAmountPaid,
      balanceDue: newBalanceDue,
      paymentStatus,
      status,
      paidAt: paymentStatus === PaymentStatus.FULL ? new Date() : undefined,
      updatedBy,
    });

    // Update customer balance
    await this.contactsService.updateBalance(
      invoice.customerId,
      tenantId,
      -amount,
    );

    return this.findById(id, tenantId);
  }

  private async generateInvoiceNumber(
    tenantId: string,
    prefix: string,
  ): Promise<string> {
    const year = new Date().getFullYear();

    // Get the latest invoice for this tenant to determine sequence
    const latestInvoice = await this.invoiceRepository.findOne({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });

    let sequence = 1;
    if (latestInvoice) {
      const match = latestInvoice.invoiceNumber.match(/-(\d+)$/);
      if (match) {
        sequence = parseInt(match[1], 10) + 1;
      }
    }

    return `${prefix}-${year}-${String(sequence).padStart(4, '0')}`;
  }

  private calculateInvoiceTotals(
    items: Omit<InvoiceItem, 'id'>[],
    customerState?: string,
    businessState?: string,
  ): {
    calculatedItems: Omit<InvoiceItem, 'id'>[];
    subtotal: number;
    totalTaxAmount: number;
    taxBreakup: TaxBreakup;
  } {
    let subtotal = 0;
    let totalTaxAmount = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;

    const isIntraState = customerState && businessState && customerState === businessState;

    const calculatedItems = items.map((item) => {
      const amount = item.quantity * item.rate;
      const taxAmount = (amount * item.taxRate) / 100;
      const totalItemAmount = amount + taxAmount;

      subtotal += amount;
      totalTaxAmount += taxAmount;

      if (isIntraState) {
        totalCgst += taxAmount / 2;
        totalSgst += taxAmount / 2;
      } else {
        totalIgst += taxAmount;
      }

      return {
        ...item,
        amount,
        taxAmount,
        totalAmount: totalItemAmount,
      };
    });

    const taxBreakup: TaxBreakup = {
      cgst: Math.round(totalCgst * 100) / 100,
      sgst: Math.round(totalSgst * 100) / 100,
      igst: Math.round(totalIgst * 100) / 100,
      totalTax: Math.round(totalTaxAmount * 100) / 100,
    };

    return {
      calculatedItems,
      subtotal: Math.round(subtotal * 100) / 100,
      totalTaxAmount: Math.round(totalTaxAmount * 100) / 100,
      taxBreakup,
    };
  }
}
