import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    // Mock implementation - logs to console for MVP
    this.logger.log(`[MOCK EMAIL] Welcome email sent to ${to}`);
    this.logger.log(`Subject: Welcome to Budmate!`);
    this.logger.log(`Body: Hi ${name}, welcome to Budmate! Your GST compliance journey starts here.`);
    
    // TODO: Implement actual email sending with SMTP
    // const transporter = nodemailer.createTransport({...});
    // await transporter.sendMail({...});
  }

  async sendPasswordResetEmail(to: string, name: string, token: string): Promise<void> {
    // Mock implementation - logs to console for MVP
    const resetUrl = `http://localhost:3000/reset-password?token=${token}`;
    
    this.logger.log(`[MOCK EMAIL] Password reset email sent to ${to}`);
    this.logger.log(`Subject: Reset Your Budmate Password`);
    this.logger.log(`Body: Hi ${name}, click here to reset your password: ${resetUrl}`);
    
    // TODO: Implement actual email sending with SMTP
  }

  async sendInvoiceEmail(to: string, invoiceNumber: string, pdfUrl: string): Promise<void> {
    // Mock implementation
    this.logger.log(`[MOCK EMAIL] Invoice email sent to ${to}`);
    this.logger.log(`Subject: Invoice ${invoiceNumber} from Budmate`);
    this.logger.log(`Body: Please find your invoice attached. PDF: ${pdfUrl}`);
  }

  async sendGstReminderEmail(to: string, gstForm: string, dueDate: string): Promise<void> {
    // Mock implementation
    this.logger.log(`[MOCK EMAIL] GST reminder sent to ${to}`);
    this.logger.log(`Subject: Reminder: ${gstForm} due on ${dueDate}`);
    this.logger.log(`Body: Don't forget to file your ${gstForm} before ${dueDate}`);
  }
}
