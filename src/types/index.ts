// =============================================================================
// Core Application Types
// =============================================================================

export interface AppConfig {
  PREVIEW_API_KEY?: string
  MANAGEMENT_API_KEY?: string
}

export interface KontentContext {
  environmentId: string
  userId: string
  userEmail: string
  userRoles: Array<{
    id: string
    codename?: string
  }>
}

export interface Language {
  id: string
  name: string
  codename: string
}

// =============================================================================
// API Types
// =============================================================================

export type ApiType = 'preview' | 'management'
export type ViewMode = 'schema' | 'raw'

export interface ApiError {
  error: string
  details?: unknown
  code?: string
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: ApiError
  isLoading?: boolean
}

// =============================================================================
// UI State Types  
// =============================================================================

export interface FormValidation {
  isValid: boolean
  errors: string[]
}

export interface NotificationState {
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
  id: string
}

// =============================================================================
// Constants
// =============================================================================

export const API_TYPES = {
  PREVIEW: 'preview' as const,
  MANAGEMENT: 'management' as const,
} as const

export const VIEW_MODES = {
  SCHEMA: 'schema' as const,
  RAW: 'raw' as const,
} as const

export const API_LABELS = {
  [API_TYPES.PREVIEW]: 'Preview Delivery API',
  [API_TYPES.MANAGEMENT]: 'Management API',
} as const

export const ERROR_MESSAGES = {
  NO_CODENAME: 'Please enter a content item codename and select a language.',
  INVALID_LANGUAGE: 'Please select a valid language.',
  API_UNAVAILABLE: (apiType: string) => `${apiType} API is not available`,
  INIT_FAILED: 'Failed to initialize custom app context',
  LANGUAGES_FAILED: 'Failed to fetch languages',
  CLIPBOARD_FAILED: 'Failed to copy to clipboard',
  UNEXPECTED_ERROR: 'An unexpected error occurred',
} as const

export const SUCCESS_MESSAGES = {
  CLIPBOARD_SUCCESS: 'Content copied to clipboard!',
} as const