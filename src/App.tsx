import { useState, useEffect, useCallback, useMemo } from 'react'
import { getCustomAppContext, type CustomAppContext } from '@kontent-ai/custom-app-sdk'
import { KontentApiService } from './services/apiService'
import { JsonViewer, Notification } from './components'
import { useNotifications, useDebounce, useFormValidation } from './hooks'
import type { 
  AppConfig, 
  KontentContext, 
  Language, 
  ApiType, 
  ViewMode
} from './types'
import { 
  API_TYPES,
  VIEW_MODES,
  API_LABELS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
} from './types'
import './App.css'

/**
 * Optimized main application component with improved state management,
 * error handling, and user experience
 */
function App() {
  // Core application state
  const [apiService, setApiService] = useState<KontentApiService | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false) // Prevent multiple initializations
  
  // Form state with debouncing for better performance
  const [contentItemCodename, setContentItemCodename] = useState('')
  const [selectedLanguageId, setSelectedLanguageId] = useState<string>('')
  const [selectedApi, setSelectedApi] = useState<ApiType>(API_TYPES.PREVIEW)
  const [viewMode, setViewMode] = useState<ViewMode>(VIEW_MODES.SCHEMA)
  
  // API data state
  const [languages, setLanguages] = useState<Language[]>([])
  const [languagesLoading, setLanguagesLoading] = useState(false)
  const [apiData, setApiData] = useState<any>(null)
  const [apiLoading, setApiLoading] = useState(false)

  // Custom hooks for enhanced functionality
  const notifications = useNotifications()
  const validation = useFormValidation()
  const debouncedCodename = useDebounce(contentItemCodename, 300)

  /**
   * Manual refresh languages function (for retry button if needed)
   */
  const refreshLanguages = useCallback(async () => {
    if (!apiService || !apiService.isApiAvailable(API_TYPES.MANAGEMENT)) {
      notifications.showWarning('Management API not available')
      return
    }

    setLanguagesLoading(true)
    try {
      console.log('🔄 Manually refreshing languages...')
      // Clear cache first to force fresh fetch
      apiService.clearLanguageCache()
      
      const languageList = await apiService.fetchLanguages()
      setLanguages(languageList)
      
      // Set default language as selected if available
      const defaultLang = languageList.find((lang: Language) => lang.codename === 'default') || languageList[0]
      if (defaultLang) {
        setSelectedLanguageId(defaultLang.id)
      }
      
      notifications.showSuccess('Languages refreshed successfully')
    } catch (err: any) {
      console.error('Failed to refresh languages:', err)
      
      if (err?.details?.status === 429) {
        notifications.showError('Rate limit reached. Please wait before trying again.')
      } else {
        notifications.showError('Failed to refresh languages')
      }
    } finally {
      setLanguagesLoading(false)
    }
  }, [apiService, notifications])

  /**
   * Initialize application with enhanced error handling and dev fallback
   */
  useEffect(() => {
    // Prevent multiple initializations
    if (initialized) {
      console.log('⏭️ Skipping initialization - already initialized')
      return
    }

    const initializeApp = async () => {
      try {
        console.log('🚀 Initializing Kontent.ai Custom App...')
        setInitialized(true)
        
        let appContext: KontentContext | null = null
        let appConfig: AppConfig | null = null

        try {
          const response: CustomAppContext = await getCustomAppContext()
        
        if (response.isError) {
            console.warn('⚠️ Custom app context error:', response.code, response.description)
            throw new Error(`Custom app context error: ${response.code} - ${response.description}`)
          } else {
            appContext = response.context as KontentContext
            appConfig = response.config as AppConfig
            console.log('✅ Custom app context received successfully')
          }
        } catch (contextError) {
          console.warn('⚠️ Failed to get custom app context:', contextError)
        }

        if (!appContext || !appConfig) {
          throw new Error('Failed to initialize application context')
        }

        // Debug logging for development
        console.log('🔧 Application Configuration:', {
          environmentId: appContext.environmentId,
          hasManagementKey: !!appConfig.MANAGEMENT_API_KEY,
          hasPreviewKey: !!appConfig.PREVIEW_API_KEY,
          userId: appContext.userId
        })

        // Validate required configuration
        if (!appContext.environmentId) {
          throw new Error('Environment ID is missing from configuration')
        }

        if (!appConfig.MANAGEMENT_API_KEY && !appConfig.PREVIEW_API_KEY) {
          throw new Error('No API keys available in configuration')
        }

        // Initialize API service
        const service = new KontentApiService(appContext, appConfig)
        setApiService(service)

        // Set default API based on available APIs
        const availableApis = service.getAvailableApis()
        if (availableApis.length > 0) {
          setSelectedApi(availableApis[0])
        }

        // Fetch languages if management API is available (with retry logic)
        if (service.isApiAvailable(API_TYPES.MANAGEMENT)) {
          try {
            console.log('🌐 Attempting to fetch languages...')
            await service.fetchLanguages()
            const languages = await service.fetchLanguages() // Use cached version
            setLanguages(languages)
            
            // Set default language
            const defaultLang = languages.find((lang: Language) => lang.codename === 'default') || languages[0]
            if (defaultLang) {
              setSelectedLanguageId(defaultLang.id)
            }
            console.log('✅ Languages loaded successfully')
          } catch (languageError: any) {
            console.error('🚨 Failed to fetch languages:', languageError)
            
            // Handle rate limiting specifically
            if (languageError?.details?.status === 429) {
              notifications.showWarning('Rate limit reached. Please wait before trying again.')
            } else {
              notifications.showWarning('Unable to fetch languages. You can still use the Preview API if available.')
            }
          }
        } else {
          notifications.showInfo('Management API not available. Using Preview API only.')
        }

      } catch (err) {
        console.error('❌ Application initialization failed:', err)
        const errorMessage = typeof err === 'string' ? err : ERROR_MESSAGES.INIT_FAILED
        setError(errorMessage)
        notifications.showError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    initializeApp()
  }, []) // Remove dependencies to prevent re-runs

  /**
   * Fetch API data with comprehensive validation and error handling
   */
  const fetchAPIData = useCallback(async () => {
    // Validate form before proceeding
    const formValidation = validation.validateForm({
      contentItemCodename: debouncedCodename,
      selectedLanguageId
    })

    if (!formValidation.isValid) {
      notifications.showError(ERROR_MESSAGES.NO_CODENAME)
      return
    }

    if (!apiService) {
      notifications.showError('API service not initialized')
      return
    }

    const selectedLanguage = languages.find(lang => lang.id === selectedLanguageId)
    if (!selectedLanguage) {
      notifications.showError(ERROR_MESSAGES.INVALID_LANGUAGE)
      return
    }

    if (!apiService.isApiAvailable(selectedApi)) {
      const apiLabel = API_LABELS[selectedApi] || selectedApi
      notifications.showError(ERROR_MESSAGES.API_UNAVAILABLE(apiLabel))
      return
    }

    setApiLoading(true)
    setApiData(null)

    try {
      const data = await apiService.fetchContent(selectedApi, debouncedCodename, selectedLanguage)
      setApiData(data)
      notifications.showSuccess(`Data fetched successfully from ${API_LABELS[selectedApi]}`)
    } catch (error: any) {
      console.error('API error:', error)
      const errorMessage = error?.error || ERROR_MESSAGES.UNEXPECTED_ERROR
      notifications.showError(errorMessage)
      setApiData(error?.error ? error : { error: errorMessage, details: error })
    } finally {
      setApiLoading(false)
    }
  }, [
    validation,
    debouncedCodename,
    selectedLanguageId,
    apiService,
    languages,
    selectedApi,
    notifications
  ])

  /**
   * Copy to clipboard with user feedback
   */
  const copyToClipboard = useCallback(async () => {
    if (!apiData) {
      notifications.showWarning('No data to copy')
      return
    }
    
    try {
      await navigator.clipboard.writeText(JSON.stringify(apiData, null, 2))
      notifications.showSuccess(SUCCESS_MESSAGES.CLIPBOARD_SUCCESS)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
      notifications.showError(ERROR_MESSAGES.CLIPBOARD_FAILED)
    }
  }, [apiData, notifications])

  /**
   * Memoized API options for better performance
   */
  const availableApiOptions = useMemo(() => {
    if (!apiService) return []
    return apiService.getAvailableApis().map(api => ({
      value: api,
      label: API_LABELS[api]
    }))
  }, [apiService])

  /**
   * Memoized form validation state
   */
  const isFormValid = useMemo(() => {
    return debouncedCodename.trim().length > 0 && 
           selectedLanguageId.length > 0 && 
           !validation.hasFieldError('contentItemCodename') &&
           !validation.hasFieldError('selectedLanguageId')
  }, [debouncedCodename, selectedLanguageId, validation])

  /**
   * Handle codename input with validation
   */
  const handleCodenameChange = useCallback((value: string) => {
    setContentItemCodename(value)
    validation.validateField('contentItemCodename', value)
  }, [validation])

  /**
   * Handle language selection with validation
   */
  const handleLanguageChange = useCallback((value: string) => {
    setSelectedLanguageId(value)
    validation.validateField('selectedLanguageId', value)
  }, [validation])

  if (loading) {
    return <div className="loading">Loading custom app...</div>
  }

  if (error) {
    return <div className="error">Error: {error}</div>
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Kontent.ai API Preview Custom App</h1>
        <p>Preview content items using Delivery and Management APIs</p>
      </header>

      <div className="controls">
        <div className="control-row">
        <div className="form-group">
          <label htmlFor="codename">Content Item Codename:</label>
          <input
            id="codename"
            type="text"
            value={contentItemCodename}
              onChange={(e) => handleCodenameChange(e.target.value)}
            placeholder="Enter content item codename"
              className={`input-field ${validation.hasFieldError('contentItemCodename') ? 'input-field--error' : ''}`}
              aria-describedby={validation.hasFieldError('contentItemCodename') ? 'codename-error' : undefined}
            />
            {validation.hasFieldError('contentItemCodename') && (
              <div id="codename-error" className="field-error">
                {validation.getFieldErrors('contentItemCodename')[0]}
              </div>
            )}
          </div>
        </div>

        <div className="control-row">
          <div className="form-group">
            <label htmlFor="api-select">API:</label>
            <select
              id="api-select"
              value={selectedApi}
              onChange={(e) => setSelectedApi(e.target.value as ApiType)}
              className="select-field"
            >
              {availableApiOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="language-select">Language:</label>
            <div className="language-select-wrapper">
              <select
                id="language-select"
                value={selectedLanguageId}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={languagesLoading || languages.length === 0}
                className={`select-field ${validation.hasFieldError('selectedLanguageId') ? 'select-field--error' : ''}`}
                aria-describedby={validation.hasFieldError('selectedLanguageId') ? 'language-error' : undefined}
              >
                {languagesLoading ? (
                  <option value="">Loading languages...</option>
                ) : languages.length === 0 ? (
                  <option value="">No languages available</option>
                ) : (
                  languages.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.name} ({lang.codename})
                    </option>
                  ))
                )}
              </select>
              {languages.length === 0 && !languagesLoading && apiService?.isApiAvailable(API_TYPES.MANAGEMENT) && (
                <button
                  type="button"
                  onClick={refreshLanguages}
                  className="refresh-languages-btn"
                  disabled={languagesLoading}
                  title="Retry loading languages"
                >
                  🔄
                </button>
              )}
            </div>
            {validation.hasFieldError('selectedLanguageId') && (
              <div id="language-error" className="field-error">
                {validation.getFieldErrors('selectedLanguageId')[0]}
              </div>
            )}
          </div>

          <button 
            onClick={fetchAPIData} 
            disabled={!isFormValid || apiLoading}
            className="fetch-button"
            aria-describedby="fetch-button-status"
          >
            {apiLoading ? 'Fetching...' : 'Fetch Data'}
          </button>
        </div>
      </div>

      {apiData && (
        <div className="results">
          <div className="results-header">
            <div className="view-controls">
              <label>
                <input
                  type="radio"
                  name="viewMode"
                  value={VIEW_MODES.SCHEMA}
                  checked={viewMode === VIEW_MODES.SCHEMA}
                  onChange={(e) => setViewMode(e.target.value as ViewMode)}
                />
                Schema View
              </label>
              <label>
                <input
                  type="radio"
                  name="viewMode"
                  value={VIEW_MODES.RAW}
                  checked={viewMode === VIEW_MODES.RAW}
                  onChange={(e) => setViewMode(e.target.value as ViewMode)}
                />
                Raw JSON
              </label>
            </div>
            <button onClick={copyToClipboard} className="copy-button">
              📋 Copy to Clipboard
            </button>
          </div>

          <div className="results-content">
            {viewMode === VIEW_MODES.SCHEMA ? (
              <div className="json-viewer-container">
                <JsonViewer data={apiData} expanded={true} maxDepth={15} />
              </div>
            ) : (
              <pre className="raw-json">
                {JSON.stringify(apiData, null, 2)}
              </pre>
              )}
            </div>
          </div>
        )}

      {!apiData && !apiLoading && (
        <div className="no-data">
          <p>No data fetched yet. Select a content item and language, then click "Fetch Data".</p>
        </div>
      )}

      {/* Notification system */}
      <div className="notifications">
        {notifications.notifications.map(notification => (
          <Notification
            key={notification.id}
            notification={notification}
            onClose={notifications.removeNotification}
          />
        ))}
      </div>
    </div>
  )
}

export default App
