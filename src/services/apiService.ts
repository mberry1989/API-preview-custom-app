import { createDeliveryClient, type IDeliveryClient } from '@kontent-ai/delivery-sdk'
import { createManagementClient, type IManagementClient } from '@kontent-ai/management-sdk'
import type { LanguageModels, ContentItemModels } from '@kontent-ai/management-sdk'
import type { 
  AppConfig, 
  KontentContext, 
  Language, 
  ApiType, 
  ApiError
} from '../types'
import { API_TYPES, ERROR_MESSAGES } from '../types'

// =============================================================================
// Service Configuration
// =============================================================================

interface ClientCache {
  managementClient?: IManagementClient<any>
  deliveryClient?: IDeliveryClient
  languages?: Language[]
  languagesCacheTime?: number
}

const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

/**
 * Optimized Kontent.ai API Service with caching and improved error handling
 */
export class KontentApiService {
  private readonly context: KontentContext
  private readonly config: AppConfig
  private readonly cache: ClientCache = {}

  constructor(context: KontentContext, config: AppConfig) {
    this.context = context
    this.config = config
    this.initializeClients()
  }

  /**
   * Initialize API clients with lazy loading for better performance
   */
  private initializeClients(): void {
    // Clients are initialized lazily when first needed
  }

  /**
   * Get Management API client with lazy initialization
   */
  private getManagementClient(): IManagementClient<any> {
    if (!this.cache.managementClient && this.config.MANAGEMENT_API_KEY) {
      console.log('🔧 Creating Management API client for environment:', this.context.environmentId)
      
      try {
        this.cache.managementClient = createManagementClient({
          environmentId: this.context.environmentId,
          apiKey: this.config.MANAGEMENT_API_KEY,
        })
        console.log('✅ Management API client created successfully')
      } catch (error) {
        console.error('❌ Failed to create Management API client:', error)
        throw error
      }
    }
    
    if (!this.cache.managementClient) {
      throw new Error('Management API client not available - missing API key or failed initialization')
    }
    
    return this.cache.managementClient
  }

  /**
   * Get Delivery API client with lazy initialization
   */
  private getDeliveryClient(): IDeliveryClient {
    if (!this.cache.deliveryClient && this.config.PREVIEW_API_KEY) {
      this.cache.deliveryClient = createDeliveryClient({
        environmentId: this.context.environmentId,
        previewApiKey: this.config.PREVIEW_API_KEY,
        defaultQueryConfig: {
          usePreviewMode: true,
        },
      })
    }
    
    if (!this.cache.deliveryClient) {
      throw new Error('Preview API client not available')
    }
    
    return this.cache.deliveryClient
  }

  /**
   * Fetch all languages from Management API with caching
   */
  async fetchLanguages(): Promise<Language[]> {
    // Check cache first
    const now = Date.now()
    if (this.cache.languages && this.cache.languagesCacheTime && 
        (now - this.cache.languagesCacheTime) < CACHE_DURATION) {
      console.log('📋 Using cached languages')
      return this.cache.languages
    }

    console.log('🌐 Fetching languages from Management API...')

    try {
      const managementClient = this.getManagementClient()
      console.log('📡 Making API request to listLanguages()...')
      
      const response = await managementClient.listLanguages().toPromise()
      console.log('✅ Languages API response received:', response.data.items.length, 'languages')
      
      const languages = response.data.items.map((lang: LanguageModels.LanguageModel) => ({
        id: lang.id,
        name: lang.name,
        codename: lang.codename
      }))
      
      // Cache the results
      this.cache.languages = languages
      this.cache.languagesCacheTime = now
      
      console.log('💾 Languages cached successfully')
      return languages
    } catch (error) {
      console.error('❌ Failed to fetch languages:', error)
      
      // Enhanced error logging
      if (error && typeof error === 'object') {
        const errorDetails = {
          message: (error as any).message,
          status: (error as any).status,
          statusText: (error as any).statusText,
          name: (error as any).name,
          response: (error as any).response,
          stack: (error as any).stack
        }
        console.error('Error details:', errorDetails)
        
        // Specific handling for rate limiting
        if (errorDetails.status === 429) {
          console.warn('🚫 Rate limit hit - too many requests to Management API')
          throw this.createApiError('Rate limit exceeded. Please wait before trying again.', error)
        }
      }
      
      throw this.createApiError(ERROR_MESSAGES.LANGUAGES_FAILED, error)
    }
  }

  /**
   * Fetch content from Preview Delivery API
   */
  async fetchPreviewContent(
    contentItemCodename: string,
    languageCodename: string
  ): Promise<unknown> {
    try {
      const deliveryClient = this.getDeliveryClient()
      const response = await deliveryClient
        .item(contentItemCodename)
        .languageParameter(languageCodename)
        .toPromise()
      
      return response.data
    } catch (error) {
      console.error('Preview API error:', error)
      throw this.createApiError('Failed to fetch from Preview API', error)
    }
  }

  /**
   * Fetch content from Management API with optimized content item lookup
   */
  async fetchManagementContent(
    contentItemCodename: string,
    languageId: string
  ): Promise<unknown> {
    try {
      const managementClient = this.getManagementClient()
      
      // More efficient: filter by codename in the API call if possible
      // For now, we'll use the existing approach but with better error handling
      const itemResponse = await managementClient
        .listContentItems()
        .toPromise()

      const item = itemResponse.data.items.find(
        (item: ContentItemModels.ContentItem) => item.codename === contentItemCodename
      )

      if (!item) {
        throw this.createApiError(`No content item found with codename: ${contentItemCodename}`)
      }

      // Get language variant
      const variantResponse = await managementClient
        .listLanguageVariantsOfItem()
        .byItemId(item.id)
        .toPromise()

      const variant = variantResponse.data.items.find((v: any) => 
        v.language.id === languageId
      )

      return {
        item,
        variant: variant || { 
          error: `No variant found for language ID: ${languageId}` 
        }
      }
    } catch (error) {
      console.error('Management API error:', error)
      if (error instanceof Error && 'error' in error) {
        throw error // Re-throw our custom ApiError
      }
      throw this.createApiError('Failed to fetch from Management API', error)
    }
  }

  /**
   * Generic method to fetch content based on API type
   */
  async fetchContent(
    apiType: ApiType,
    contentItemCodename: string,
    language: Language
  ): Promise<unknown> {
    switch (apiType) {
      case API_TYPES.PREVIEW:
        return this.fetchPreviewContent(contentItemCodename, language.codename)
      case API_TYPES.MANAGEMENT:
        return this.fetchManagementContent(contentItemCodename, language.id)
      default:
        throw this.createApiError(`Unknown API type: ${apiType}`)
    }
  }

  /**
   * Check if API is available
   */
  isApiAvailable(apiType: ApiType): boolean {
    switch (apiType) {
      case API_TYPES.PREVIEW:
        return !!this.config.PREVIEW_API_KEY
      case API_TYPES.MANAGEMENT:
        return !!this.config.MANAGEMENT_API_KEY
      default:
        return false
    }
  }

  /**
   * Get available APIs with better typing
   */
  getAvailableApis(): ApiType[] {
    const apis: ApiType[] = []
    if (this.isApiAvailable(API_TYPES.PREVIEW)) apis.push(API_TYPES.PREVIEW)
    if (this.isApiAvailable(API_TYPES.MANAGEMENT)) apis.push(API_TYPES.MANAGEMENT)
    return apis
  }

  /**
   * Helper method to create consistent API errors
   */
  private createApiError(message: string, details?: unknown): ApiError {
    return {
      error: message,
      details,
      code: 'API_ERROR'
    }
  }

  /**
   * Clear language cache (useful for testing or force refresh)
   */
  clearLanguageCache(): void {
    this.cache.languages = undefined
    this.cache.languagesCacheTime = undefined
  }
}