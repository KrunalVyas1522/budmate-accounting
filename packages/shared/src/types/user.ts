import { UserRole } from './common';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  twoFactorEnabled: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantMembership {
  id: string;
  userId: string;
  tenantId: string;
  role: UserRole;
  invitedBy?: string;
  joinedAt: Date;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
}

export interface JWTPayload {
  sub: string;
  email: string;
  tenantId: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  tradeName: string;
  gstin: string;
  phone: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  newPassword: string;
}

export interface InviteUserData {
  email: string;
  role: UserRole;
  tenantId: string;
}
