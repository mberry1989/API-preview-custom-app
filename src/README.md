# Kontent.ai API Preview Custom App

A high-performance, enterprise-grade React application for previewing content from Kontent.ai using both Preview Delivery API and Management API.

## 🏗️ Architecture

### Clean Code Principles
- **Separation of Concerns**: Services, components, hooks, and types are properly separated
- **DRY (Don't Repeat Yourself)**: Shared logic is extracted into reusable hooks and utilities
- **SOLID Principles**: Each module has a single responsibility with clear interfaces
- **Performance Optimized**: Memoization, debouncing, lazy loading, and caching implemented

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── JsonViewer.tsx   # Optimized JSON viewer with memoization
│   ├── Notification.tsx # Modern notification system
│   ├── *.css           # Component-specific styles
│   └── index.ts        # Clean exports
├── hooks/              # Custom React hooks
│   ├── useNotifications.ts  # Notification management
│   ├── useDebounce.ts      # Input debouncing
│   ├── useFormValidation.ts # Form validation logic
│   └── index.ts            # Clean exports
├── services/           # Business logic & API interactions
│   ├── apiService.ts   # Optimized Kontent.ai API service
│   └── index.ts        # Clean exports
├── types/              # TypeScript definitions
│   └── index.ts        # All types, constants, and enums
├── App.tsx             # Main application component
├── App.css             # Application styles
└── main.tsx            # Entry point
```

## 🚀 Performance Optimizations

### React Performance
- **React.memo**: JsonViewer component memoized to prevent unnecessary re-renders
- **useCallback**: Event handlers memoized to prevent child re-renders
- **useMemo**: Expensive computations cached (API options, form validation)
- **Debouncing**: User input debounced to prevent excessive API calls

### API Performance
- **Lazy Initialization**: API clients created only when needed
- **Caching**: Languages cached for 5 minutes to reduce API calls
- **Error Handling**: Robust error handling with user-friendly messages
- **Request Optimization**: Efficient content item lookup strategies

### Bundle Performance
- **Tree Shaking**: Proper imports to enable dead code elimination
- **Code Splitting**: Components can be easily code-split if needed
- **CSS Containment**: Performance-optimized CSS with containment rules

## 🎨 User Experience

### Modern UI/UX
- **No Alert Dialogs**: Custom notification system replaces alert()
- **Real-time Validation**: Form validation with helpful error messages
- **Accessibility**: ARIA labels, focus management, keyboard navigation
- **Responsive Design**: Mobile-first responsive layout
- **Dark Mode**: Automatic dark mode support

### Developer Experience
- **TypeScript**: Full type safety with comprehensive type definitions
- **JSDoc**: Comprehensive documentation for all functions
- **Constants**: No magic strings - all text centralized in constants
- **Error Boundaries**: Graceful error handling with user feedback
- **Clean Architecture**: Easy to understand, test, and maintain

## 📋 Features

### Core Functionality
- **Dual API Support**: Preview Delivery API and Management API
- **Language Selection**: Dynamic language dropdown with caching
- **Content Preview**: Two view modes (Schema and Raw JSON)
- **Copy to Clipboard**: One-click content copying with feedback
- **Form Validation**: Real-time validation with error messages

### Technical Features
- **API Caching**: 5-minute cache for language data
- **Debounced Input**: 300ms debounce on form inputs
- **Error Recovery**: Graceful handling of API failures
- **Performance Monitoring**: CSS containment for scroll performance
- **Accessibility**: WCAG compliant with proper ARIA attributes

## 🔧 Technical Implementation

### State Management
- **Custom Hooks**: Centralized state logic in reusable hooks
- **Memoization**: Performance optimized with React.memo and useMemo
- **Validation**: Real-time form validation with helpful messages
- **Notifications**: Centralized notification system

### API Service
```typescript
// Lazy initialization for better performance
const client = this.getManagementClient() // Created only when needed

// Caching for reduced API calls
if (this.cache.languages && this.cache.languagesCacheTime) {
  return this.cache.languages // Return cached data
}

// Error handling with user-friendly messages
throw this.createApiError(ERROR_MESSAGES.LANGUAGES_FAILED, error)
```

### Component Optimization
```typescript
// Memoized component with performance optimizations
export const JsonViewer: React.FC<JsonViewerProps> = memo(({ 
  data, 
  maxDepth = 10,  // Prevent performance issues
  currentDepth = 0 
}) => {
  const toggleExpanded = useCallback(() => {
    setIsExpanded(prev => !prev)
  }, []) // Memoized event handler
})
```

## 🧪 Code Quality

### Type Safety
- **Strict TypeScript**: No `any` types except where necessary
- **Interface Definitions**: Clear contracts for all data structures
- **Enum Constants**: Type-safe constants for magic values
- **Generic Types**: Reusable type definitions

### Error Handling
- **Consistent Patterns**: Standardized error handling across the app
- **User Feedback**: All errors show user-friendly messages
- **Logging**: Comprehensive error logging for debugging
- **Recovery**: Graceful degradation when APIs fail

### Testing Ready
- **Dependency Injection**: Services can be easily mocked
- **Pure Functions**: Most logic is side-effect free
- **Separation of Concerns**: Business logic separated from UI
- **Predictable State**: State changes are predictable and testable

## 🎯 Business Value

### Maintainability
- **Clear Architecture**: Easy to understand and modify
- **Modular Design**: Changes isolated to specific modules
- **Documentation**: Comprehensive inline documentation
- **Standards**: Follows React and TypeScript best practices

### Scalability
- **Performance**: Optimized for large datasets and frequent usage
- **Extensibility**: Easy to add new features and APIs
- **Reusability**: Components and hooks can be reused
- **Future-Proof**: Built with modern React patterns

### User Productivity
- **Fast Loading**: Optimized bundle and runtime performance
- **Error Prevention**: Real-time validation prevents user errors
- **Clear Feedback**: Users always know the state of their actions
- **Accessibility**: Usable by users with disabilities

This application demonstrates enterprise-level React development with a focus on performance, maintainability, and user experience.