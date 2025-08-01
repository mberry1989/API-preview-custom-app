import { useState, memo, useCallback } from 'react'
import './JsonViewer.css'

export interface JsonViewerProps {
  data: unknown
  expanded?: boolean
  className?: string
  maxDepth?: number
  currentDepth?: number
}

/**
 * Optimized JSON viewer component with collapsible functionality, memoization, and performance improvements
 * Features:
 * - React.memo for performance optimization
 * - useCallback for event handlers
 * - Depth limiting to prevent performance issues
 * - Better type safety
 */
export const JsonViewer: React.FC<JsonViewerProps> = memo(({ 
  data, 
  expanded = false, 
  className = '',
  maxDepth = 10,
  currentDepth = 0
}) => {
  const [isExpanded, setIsExpanded] = useState(expanded)

  const toggleExpanded = useCallback(() => {
    setIsExpanded(prev => !prev)
  }, [])

  // Prevent excessive nesting for performance
  if (currentDepth >= maxDepth) {
    return <span className="json-max-depth">... (max depth reached)</span>
  }

  // Handle null and undefined
  if (data === null) return <span className="json-null">null</span>
  if (data === undefined) return <span className="json-undefined">undefined</span>
  
  // Handle primitive types
  if (typeof data === 'string') {
    return <span className="json-string">"{data}"</span>
  }
  
  if (typeof data === 'number') {
    return <span className="json-number">{data}</span>
  }
  
  if (typeof data === 'boolean') {
    return <span className="json-boolean">{data.toString()}</span>
  }
  
  // Handle arrays
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return <span className="json-punctuation">[]</span>
    }
    
    return (
      <div className={`json-container ${className}`}>
        <span 
          className="json-toggle"
          onClick={toggleExpanded}
        >
          <span className="json-arrow">{isExpanded ? '▼' : '▶'}</span>
          <span className="json-punctuation">[</span>
        </span>
        {isExpanded && (
          <div className="json-content">
            {data.map((item, index) => (
              <div key={index} className="json-line">
                <JsonViewer 
                  data={item} 
                  expanded={false}
                  maxDepth={maxDepth}
                  currentDepth={currentDepth + 1}
                />
                {index < data.length - 1 && <span className="json-punctuation">,</span>}
              </div>
            ))}
          </div>
        )}
        {!isExpanded && data.length > 0 && (
          <span className="json-preview"> {data.length} items </span>
        )}
        <span className="json-punctuation">]</span>
      </div>
    )
  }
  
  // Handle objects
  if (typeof data === 'object') {
    const keys = Object.keys(data as Record<string, unknown>)
    if (keys.length === 0) {
      return <span className="json-punctuation">{'{}'}</span>
    }
    
    return (
      <div className={`json-container ${className}`}>
        <span 
          className="json-toggle"
          onClick={toggleExpanded}
        >
          <span className="json-arrow">{isExpanded ? '▼' : '▶'}</span>
          <span className="json-punctuation">{'{'}</span>
        </span>
        {isExpanded && (
          <div className="json-content">
            {keys.map((key, index) => (
              <div key={key} className="json-line">
                <span className="json-key">"{key}"</span>
                <span className="json-punctuation">: </span>
                <JsonViewer 
                  data={(data as Record<string, unknown>)[key]} 
                  expanded={false}
                  maxDepth={maxDepth}
                  currentDepth={currentDepth + 1}
                />
                {index < keys.length - 1 && <span className="json-punctuation">,</span>}
              </div>
            ))}
          </div>
        )}
        {!isExpanded && keys.length > 0 && (
          <span className="json-preview"> {keys.length} properties </span>
        )}
        <span className="json-punctuation">{'}'}</span>
      </div>
    )
  }
  
  // Fallback for unknown types
  return <span className="json-unknown">{String(data)}</span>
})

JsonViewer.displayName = 'JsonViewer'

export default JsonViewer