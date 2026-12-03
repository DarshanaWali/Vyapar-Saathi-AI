import { BusinessMode, BusinessProfile, OwnerPriority, Product, RegistrationStatus } from '../types/business';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8080';

const TOKEN_STORAGE_KEY = 'vyapar_saathi_jwt_token';

export type BackendBusinessMode = 'MANUFACTURER' | 'RESELLER';
export type BackendRegistrationStatus = 'REGISTERED' | 'UNREGISTERED' | 'NOT_SURE';
export type BackendOwnerPriority =
  | 'PROFITABILITY'
  | 'STABILITY'
  | 'GROWTH'
  | 'REDUCED_WORKLOAD'
  | 'CASH_PRESERVATION';

export interface BackendBusinessProfileDto {
  id: number;
  businessName: string;
  tagline: string | null;
  businessCategory: string;
  businessModel: BackendBusinessMode;
  registrationStatus: BackendRegistrationStatus;
  businessStructure: string;
  udyamStatus: 'REGISTERED' | 'NOT_REGISTERED' | 'NOT_SURE';
  gstStatus: 'REGISTERED' | 'NOT_REGISTERED' | 'NOT_SURE';
  employeeCount: number;
  zeroEmployeeMode: boolean;
  preferredLanguage: string;
  location: string;
  ownerName: string;
  ownerRole: string;
  ownerWeeklyHoursAvailable: number;
  ownerHoursCommitted: number;
  primaryPriority: BackendOwnerPriority;
  secondaryPriority: BackendOwnerPriority;
  cashReserveTarget: number;
  openingCashBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendOwnerSummary {
  id: number;
  businessId: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
}

export interface BackendAuthResponse {
  token: string | null;
  tokenType: string;
  expiresInMs: number;
  owner: BackendOwnerSummary;
  businessProfile: BackendBusinessProfileDto;
}

export interface BackendProductDto {
  id: number;
  businessId: number;
  sku: string;
  name: string;
  category: string;
  description: string | null;
  sellingPrice: number;
  estimatedUnitCost: number | null;
  laborCostPerUnit: number | null;
  packagingCostPerUnit: number | null;
  stockQty: number;
  reservedQty: number;
  availableQty: number;
  reorderPoint: number;
  productionTimeMins: number;
  customisable: boolean;
  slowMoving: boolean;
  unitsSoldLast30Days: number;
  mode: BackendBusinessMode;
}

export interface BackendHealthDto {
  status: string;
  service: string;
  databaseConnected: boolean;
  databaseProduct: string;
  timestamp: string;
}

export function getStoredAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  includeAuth = true
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (includeAuth) {
    const token = getStoredAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.fieldErrors) {
        const firstFieldMsg = Object.values(errBody.fieldErrors)[0];
        message = `${errBody.message || 'Validation failed'}: ${String(firstFieldMsg)}`;
      } else if (errBody?.message) {
        message = String(errBody.message);
      }
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function mapPriorityToUi(p: BackendOwnerPriority): OwnerPriority {
  switch (p) {
    case 'STABILITY':
      return 'Stability';
    case 'GROWTH':
      return 'Growth';
    case 'REDUCED_WORKLOAD':
      return 'Reduced Workload';
    case 'CASH_PRESERVATION':
      return 'Cash Preservation';
    default:
      return 'Profitability';
  }
}

export function mapPriorityToBackend(p: OwnerPriority): BackendOwnerPriority {
  switch (p) {
    case 'Stability':
      return 'STABILITY';
    case 'Growth':
      return 'GROWTH';
    case 'Reduced Workload':
      return 'REDUCED_WORKLOAD';
    case 'Cash Preservation':
      return 'CASH_PRESERVATION';
    default:
      return 'PROFITABILITY';
  }
}

export function mapRegistrationToUi(r: BackendRegistrationStatus): RegistrationStatus {
  switch (r) {
    case 'REGISTERED':
      return 'Registered';
    case 'NOT_SURE':
      return 'Not sure';
    default:
      return 'Unregistered';
  }
}

export function mapRegistrationToBackend(r: RegistrationStatus): BackendRegistrationStatus {
  switch (r) {
    case 'Registered':
      return 'REGISTERED';
    case 'Not sure':
      return 'NOT_SURE';
    default:
      return 'UNREGISTERED';
  }
}

export function mapModeToUi(m: BackendBusinessMode): BusinessMode {
  return m === 'RESELLER' ? 'Reseller' : 'Manufacturer';
}

export function mapModeToBackend(m: BusinessMode): BackendBusinessMode {
  return m === 'Reseller' ? 'RESELLER' : 'MANUFACTURER';
}

export function mapBackendProfileToUi(
  dto: BackendBusinessProfileDto,
  existing: BusinessProfile
): BusinessProfile {
  return {
    ...existing,
    id: String(dto.id),
    businessName: dto.businessName,
    tagline: dto.tagline ?? existing.tagline,
    category: dto.businessCategory,
    ownerName: dto.ownerName,
    ownerRole: dto.ownerRole,
    location: dto.location,
    businessMode: mapModeToUi(dto.businessModel),
    registrationStatus: mapRegistrationToUi(dto.registrationStatus),
    employeeCount: dto.employeeCount,
    preferredLanguage: dto.preferredLanguage,
    ownerWeeklyHoursAvailable: dto.ownerWeeklyHoursAvailable,
    ownerHoursCommitted: dto.ownerHoursCommitted,
    primaryPriority: mapPriorityToUi(dto.primaryPriority),
    secondaryPriority: mapPriorityToUi(dto.secondaryPriority),
    cashReserveTarget: Number(dto.cashReserveTarget),
    zeroEmployeeMode: dto.zeroEmployeeMode,
    integrations: {
      ...existing.integrations,
      backendMode: 'Spring Boot API',
    },
  };
}

export function mapBackendProductToUi(dto: BackendProductDto): Product {
  const validCategories: Product['category'][] = [
    'Earrings',
    'Bracelets',
    'Necklaces',
    'Gift Sets',
    'Custom Jewellery',
  ];
  const category = validCategories.includes(dto.category as Product['category'])
    ? (dto.category as Product['category'])
    : 'Custom Jewellery';

  return {
    id: String(dto.id),
    sku: dto.sku,
    name: dto.name,
    category,
    description: dto.description ?? '',
    sellingPrice: Number(dto.sellingPrice),
    estimatedUnitCost: dto.estimatedUnitCost !== null ? Number(dto.estimatedUnitCost) : undefined,
    laborCostPerUnit: dto.laborCostPerUnit !== null ? Number(dto.laborCostPerUnit) : undefined,
    packagingCostPerUnit:
      dto.packagingCostPerUnit !== null ? Number(dto.packagingCostPerUnit) : undefined,
    stockQty: dto.stockQty,
    reservedQty: dto.reservedQty,
    reorderPoint: dto.reorderPoint,
    productionTimeMins: dto.productionTimeMins,
    isCustomisable: dto.customisable,
    isSlowMoving: dto.slowMoving,
    unitsSoldLast30Days: dto.unitsSoldLast30Days,
    mode: mapModeToUi(dto.mode),
    materialsRecipe: [],
  };
}

export async function checkBackendHealth(): Promise<BackendHealthDto> {
  return requestJson<BackendHealthDto>('/api/health', { method: 'GET' }, false);
}

export async function loginOwner(email: string, password: string): Promise<BackendAuthResponse> {
  return requestJson<BackendAuthResponse>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    false
  );
}

export async function registerOwner(payload: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  businessName: string;
  businessCategory: string;
  businessModel: BusinessMode;
  registrationStatus: RegistrationStatus;
  employeeCount: number;
  preferredLanguage: string;
  location: string;
  seedSampleCatalogue?: boolean;
}): Promise<BackendAuthResponse> {
  return requestJson<BackendAuthResponse>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        businessModel: mapModeToBackend(payload.businessModel),
        registrationStatus: mapRegistrationToBackend(payload.registrationStatus),
      }),
    },
    false
  );
}

export async function fetchCurrentSession(): Promise<BackendAuthResponse> {
  return requestJson<BackendAuthResponse>('/api/auth/me', { method: 'GET' });
}

export async function fetchBusinessProfile(): Promise<BackendBusinessProfileDto> {
  return requestJson<BackendBusinessProfileDto>('/api/business/profile', { method: 'GET' });
}

export async function updateBusinessProfileApi(
  profile: BusinessProfile
): Promise<BackendBusinessProfileDto> {
  return requestJson<BackendBusinessProfileDto>('/api/business/profile', {
    method: 'PUT',
    body: JSON.stringify({
      businessName: profile.businessName,
      tagline: profile.tagline,
      businessCategory: profile.category,
      businessModel: mapModeToBackend(profile.businessMode),
      registrationStatus: mapRegistrationToBackend(profile.registrationStatus),
      employeeCount: profile.employeeCount,
      zeroEmployeeMode: profile.zeroEmployeeMode,
      preferredLanguage: profile.preferredLanguage,
      location: profile.location,
      ownerName: profile.ownerName,
      ownerRole: profile.ownerRole,
      ownerWeeklyHoursAvailable: profile.ownerWeeklyHoursAvailable,
      ownerHoursCommitted: profile.ownerHoursCommitted,
      primaryPriority: mapPriorityToBackend(profile.primaryPriority),
      secondaryPriority: mapPriorityToBackend(profile.secondaryPriority),
      cashReserveTarget: profile.cashReserveTarget,
    }),
  });
}

export async function fetchProductsApi(): Promise<BackendProductDto[]> {
  return requestJson<BackendProductDto[]>('/api/products', { method: 'GET' });
}

export async function createProductApi(product: Omit<Product, 'id'>): Promise<BackendProductDto> {
  return requestJson<BackendProductDto>('/api/products', {
    method: 'POST',
    body: JSON.stringify({
      sku: product.sku,
      name: product.name,
      category: product.category,
      description: product.description,
      sellingPrice: product.sellingPrice,
      estimatedUnitCost: product.estimatedUnitCost ?? null,
      laborCostPerUnit: product.laborCostPerUnit ?? null,
      packagingCostPerUnit: product.packagingCostPerUnit ?? null,
      stockQty: product.stockQty,
      reservedQty: product.reservedQty,
      reorderPoint: product.reorderPoint,
      productionTimeMins: product.productionTimeMins,
      customisable: product.isCustomisable,
      slowMoving: product.isSlowMoving,
      mode: mapModeToBackend(product.mode),
    }),
  });
}
