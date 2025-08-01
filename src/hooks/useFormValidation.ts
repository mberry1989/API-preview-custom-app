import { useState, useCallback, useMemo } from 'react'
import type { FormValidation } from '../types'

interface ValidationRules {
  contentItemCodename: (value: string) => string[]
  selectedLanguageId: (value: string) => string[]
}

/**
 * Custom hook for form validation
 * Provides real-time validation with helpful error messages
 */
export const useFormValidation = () => {
  const [errors, setErrors] = useState<Record<string, string[]>>({})

  const validationRules: ValidationRules = useMemo(() => ({
    contentItemCodename: (value: string) => {
      const errors: string[] = []
      if (!value.trim()) {
        errors.push('Content item codename is required')
      } else if (value.trim().length < 2) {
        errors.push('Codename must be at least 2 characters')
      } else if (!/^[a-z0-9_]+$/.test(value.trim())) {
        errors.push('Codename can only contain lowercase letters, numbers, and underscores')
      }
      return errors
    },
    selectedLanguageId: (value: string) => {
      const errors: string[] = []
      if (!value.trim()) {
        errors.push('Please select a language')
      }
      return errors
    }
  }), [])

  const validateField = useCallback((
    fieldName: keyof ValidationRules, 
    value: string
  ): FormValidation => {
    const fieldErrors = validationRules[fieldName](value)
    
    setErrors(prev => ({
      ...prev,
      [fieldName]: fieldErrors
    }))

    return {
      isValid: fieldErrors.length === 0,
      errors: fieldErrors
    }
  }, [validationRules])

  const validateForm = useCallback((values: {
    contentItemCodename: string
    selectedLanguageId: string
  }): FormValidation => {
    const allErrors: string[] = []
    const newErrors: Record<string, string[]> = {}

    Object.entries(values).forEach(([key, value]) => {
      const fieldErrors = validationRules[key as keyof ValidationRules](value)
      newErrors[key] = fieldErrors
      allErrors.push(...fieldErrors)
    })

    setErrors(newErrors)

    return {
      isValid: allErrors.length === 0,
      errors: allErrors
    }
  }, [validationRules])

  const clearErrors = useCallback(() => {
    setErrors({})
  }, [])

  const getFieldErrors = useCallback((fieldName: string) => {
    return errors[fieldName] || []
  }, [errors])

  const hasFieldError = useCallback((fieldName: string) => {
    return (errors[fieldName] || []).length > 0
  }, [errors])

  return {
    errors,
    validateField,
    validateForm,
    clearErrors,
    getFieldErrors,
    hasFieldError
  }
}