import { useState, useCallback } from 'react'
import type { NotificationState } from '../types'

/**
 * Custom hook for managing notifications
 * Provides a clean API for showing/hiding notifications
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationState[]>([])

  const showNotification = useCallback((
    message: string, 
    type: NotificationState['type'] = 'info'
  ) => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const notification: NotificationState = { id, message, type }
    
    setNotifications(prev => [...prev, notification])
    return id
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  // Convenience methods
  const showSuccess = useCallback((message: string) => 
    showNotification(message, 'success'), [showNotification])
    
  const showError = useCallback((message: string) => 
    showNotification(message, 'error'), [showNotification])
    
  const showWarning = useCallback((message: string) => 
    showNotification(message, 'warning'), [showNotification])
    
  const showInfo = useCallback((message: string) => 
    showNotification(message, 'info'), [showNotification])

  return {
    notifications,
    showNotification,
    removeNotification,
    clearAllNotifications,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}