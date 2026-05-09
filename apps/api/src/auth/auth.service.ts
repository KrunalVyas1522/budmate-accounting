import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { TenantsService } from '../tenants/tenants.service';
import { EmailService } from '../email/email.service';
import { User } from '../database/entities/user.entity';
import { Tenant } from '../database/entities/tenant.entity';
import { TenantMembership, UserRole, MembershipStatus } from '../database/entities/tenant-membership.entity';
import { RegisterDto, LoginDto, RefreshTokenDto, ForgotPasswordDto, ResetPasswordDto } from './dto';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  tenant: Tenant;
  membership: TenantMembership;
  tokens: AuthTokens;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly tenantsService: TenantsService,
    private readonly emailService: EmailService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Validate GSTIN format
    if (!this.validateGstin(registerDto.gstin)) {
      throw new BadRequestException('Invalid GSTIN format');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    // Create user
    const user = await this.usersService.create({
      email: registerDto.email,
      password: hashedPassword,
      fullName: registerDto.fullName,
      phone: registerDto.phone,
    });

    // Create tenant (business)
    const tenant = await this.tenantsService.create({
      tradeName: registerDto.tradeName,
      gstin: registerDto.gstin.toUpperCase(),
      address: registerDto.address,
      phone: registerDto.phone,
      email: registerDto.email,
    });

    // Create owner membership
    const membership = await this.tenantsService.createMembership({
      userId: user.id,
      tenantId: tenant.id,
      role: UserRole.OWNER,
      status: MembershipStatus.ACTIVE,
      joinedAt: new Date(),
    });

    // Generate tokens
    const tokens = await this.generateTokens(user, tenant, membership);

    // Send welcome email (mock for now)
    await this.emailService.sendWelcomeEmail(user.email, user.fullName);

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword as User,
      tenant,
      membership,
      tokens,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    // Find user by email
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    // Get active membership
    const membership = await this.tenantsService.findActiveMembership(user.id);
    if (!membership) {
      throw new UnauthorizedException('No active tenant membership found');
    }

    // Get tenant
    const tenant = await this.tenantsService.findById(membership.tenantId);
    if (!tenant || !tenant.isActive) {
      throw new UnauthorizedException('Tenant account is disabled');
    }

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    // Generate tokens
    const tokens = await this.generateTokens(user, tenant, membership);

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword as User,
      tenant,
      membership,
      tokens,
    };
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto): Promise<AuthTokens> {
    try {
      // Verify refresh token
      const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
        secret: this.configService.get('app.jwt.refreshSecret'),
      });

      // Get user, tenant, and membership
      const user = await this.usersService.findById(payload.sub);
      const tenant = await this.tenantsService.findById(payload.tenantId);
      const membership = await this.tenantsService.findMembership(user.id, tenant.id);

      if (!user || !tenant || !membership) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Generate new tokens
      return this.generateTokens(user, tenant, membership);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
    const user = await this.usersService.findByEmail(forgotPasswordDto.email);
    if (!user) {
      // Don't reveal if email exists
      return;
    }

    // Generate reset token
    const resetToken = await this.usersService.createPasswordResetToken(user.id);

    // Send reset email (mock for now)
    await this.emailService.sendPasswordResetEmail(user.email, user.fullName, resetToken);
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<void> {
    const user = await this.usersService.findByResetToken(resetPasswordDto.token);
    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Check if token is expired
    if (user.passwordResetExpiresAt && user.passwordResetExpiresAt < new Date()) {
      throw new BadRequestException('Reset token has expired');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 12);

    // Update password and clear reset token
    await this.usersService.updatePassword(user.id, hashedPassword);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await this.usersService.updatePassword(userId, hashedPassword);
  }

  private async generateTokens(
    user: User,
    tenant: Tenant,
    membership: TenantMembership,
  ): Promise<AuthTokens> {
    const payload = {
      sub: user.id,
      email: user.email,
      tenantId: tenant.id,
      role: membership.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('app.jwt.refreshSecret'),
      expiresIn: this.configService.get('app.jwt.refreshExpiresIn'),
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  private validateGstin(gstin: string): boolean {
    // GSTIN format: 2 digits (state) + PAN (10 chars) + 1 digit (entity) + Z + 1 digit (checksum)
    // Example: 24AAAPS7892L1ZO
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstinRegex.test(gstin.toUpperCase());
  }
}
