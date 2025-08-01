import { useEffect, useState } from 'react'
import type { NotificationState } from '../types'
import './Notification.css'

export interface NotificationProps {
  notification: NotificationState
  onClose: (id: string) => void
  autoClose?: boolean
  duration?: number
}

/**
 * Modern notification component to replace alert() calls
 */
export const Notification: React.FC<NotificationProps> = ({
  notification,
  onClose,
  autoClose = true,
  duration = 3000
}) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger animation
    setIsVisible(true)

    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(() => onClose(notification.id), 200) // Wait for animation
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [notification.id, onClose, autoClose, duration])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(() => onClose(notification.id), 200)
  }

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return '✅'
      case 'error': return '❌'
      case 'warning': return '⚠️'
      case 'info': return 'ℹ️'
      default: return 'ℹ️'
    }
  }

  return (
    <div 
      className={`notification notification--${notification.type} ${isVisible ? 'notification--visible' : ''}`}
      role="alert"
      aria-live="polite"
    >
      <div className="notification__content">
        <span className="notification__icon">{getIcon()}</span>
        <span className="notification__message">{notification.message}</span>
      </div>
      <button 
        className="notification__close"
        onClick={handleClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  )
}

export default Notification