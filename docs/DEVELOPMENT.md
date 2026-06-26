# Development Guide

## Development Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL
- Expo CLI
- Git
- VS Code (recommended)

### Local Development

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd Ecom-App
   npm install
   cd backend
   npm install
   ```

2. **Database Setup**
   - Install PostgreSQL locally
   - Create database: `createdb ecommerce`
   - Update `backend/.env` with your database URL
   - Initialize: `cd backend && node scripts/init-db.js`

3. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   npx expo start
   ```

4. **Install Expo Go App**
   - Install Expo Go on your mobile device
   - Scan QR code from terminal
   - Or use iOS Simulator/Android Emulator

## Code Structure

### Frontend Architecture

```
app/
├── (tabs)/           # Tab-based navigation
│   ├── index.tsx     # Home - Product listing
│   ├── cart.tsx      # Shopping cart
│   ├── orders.tsx    # Order history
│   └── profile.tsx   # User profile
├── auth/             # Authentication screens
│   ├── login.tsx     # Login screen
│   └── register.tsx  # Registration screen
├── product/          # Product details
│   └── [id].tsx      # Dynamic product page
└── _layout.tsx       # Root layout with providers
```

### Backend Architecture

```
backend/
├── config/
│   └── database.js   # PostgreSQL connection
├── scripts/
│   ├── init-db.js    # Database initialization
│   └── clear-orders.js # Data cleanup
├── server.js         # Main Express server
└── .env              # Environment variables
```

## Key Patterns

### State Management
- **React Context** for global state (CartContext, AuthContext)
- **AsyncStorage** for persisting auth tokens
- **Local state** for component-specific data

### API Layer
- Centralized API service in `services/api.ts`
- Automatic token injection
- Error handling and response formatting
- Modular API exports (authAPI, productAPI, cartAPI, etc.)

### Navigation
- **Expo Router** for file-based routing
- Tab navigation for main sections
- Stack navigation for authentication flows
- Modal navigation for forms

### Authentication Flow
1. User logs in → JWT token stored
2. Token included in all API requests
3. Protected routes check authentication
4. Automatic logout on token expiry

### Payment Integration
- **Stripe** for payment processing
- Payment Intents for secure payments
- Multiple payment methods (Card, UPI, COD)
- Test mode for development

## Development Best Practices

### Code Style
- Use TypeScript for type safety
- Follow React Native naming conventions
- Use TailwindCSS for styling
- Keep components small and focused

### Error Handling
- Global error boundary
- API error responses with user-friendly messages
- Loading states for async operations
- Proper error logging

### Performance
- Optimize images and assets
- Use FlatList for long lists
- Implement proper caching strategies
- Minimize re-renders with React.memo

### Security
- Never store sensitive data in plain text
- Use environment variables for secrets
- Validate all user inputs
- Implement proper authentication checks

## Common Development Tasks

### Adding a New Screen
1. Create file in appropriate directory
2. Export as default component
3. Add to navigation if needed
4. Follow existing patterns for state and API calls

### Adding a New API Endpoint
1. Add route in `backend/server.js`
2. Implement authentication if needed
3. Add proper error handling
4. Update `services/api.ts` with new function

### Database Changes
1. Create migration script
2. Update `init-db.js` for new installations
3. Test with sample data
4. Update API endpoints if needed

### Adding New Features
1. Plan the feature (UI, API, Database)
2. Create database schema if needed
3. Implement backend API
4. Build frontend components
5. Test thoroughly
6. Update documentation

## Debugging

### Frontend Debugging
- Use Expo DevTools
- React DevTools for component inspection
- Network tab for API debugging
- Console.log for quick debugging
- Flipper for advanced debugging

### Backend Debugging
- Use console.log for debugging
- Check database queries
- Test API endpoints with Postman
- Monitor server logs
- Use debugger for complex issues

### Common Issues
- **Metro bundler issues**: Clear cache with `npx expo start -c`
- **Database connection**: Check PostgreSQL is running
- **CORS issues**: Ensure proper CORS configuration
- **Authentication**: Check token storage and headers

## Testing

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Product browsing and search
- [ ] Add to cart functionality
- [ ] Cart quantity updates
- [ ] Wishlist functionality
- [ ] Checkout process
- [ ] Payment processing
- [ ] Order history
- [ ] Address management
- [ ] Payment method management
- [ ] Return requests

### API Testing
Use Postman collection with these endpoints:
- Authentication (register, login)
- Products (list, details)
- Cart operations
- Order management
- Profile management

## Deployment

### Backend Deployment
1. Choose platform (Heroku, Vercel, Railway)
2. Set environment variables
3. Configure database connection
4. Deploy and test
5. Set up monitoring

### Frontend Deployment
1. Update API URL for production
2. Build with Expo EAS Build
3. Submit to app stores
4. Configure over-the-air updates

## Environment Variables

### Development (.env)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/ecommerce
PORT=5000
JWT_SECRET=dev-secret-key
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Production
- Use secure, randomly generated secrets
- Enable SSL/TLS
- Configure proper CORS
- Set up monitoring and logging

## Contributing

### Git Workflow
1. Create feature branch from main
2. Make changes with descriptive commits
3. Test thoroughly
4. Submit pull request
5. Code review and merge

### Commit Message Format
```
type(scope): description

Examples:
feat(auth): add password reset
fix(cart): resolve quantity update bug
docs(readme): update installation guide
```

### Code Review Checklist
- [ ] Code follows project patterns
- [ ] TypeScript types are correct
- [ ] Error handling is proper
- [ ] Tests are included
- [ ] Documentation is updated

## Resources

### Documentation
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router](https://expo.github.io/router/)
- [TailwindCSS](https://tailwindcss.com/)
- [Stripe Docs](https://stripe.com/docs)

### Tools
- [Expo DevTools](https://docs.expo.dev/workflow/expo-tools/)
- [React DevTools](https://reactjs.org/blog/2019/08/15/new-react-devtools.html)
- [Postman](https://www.postman.com/)
- [pgAdmin](https://www.pgadmin.org/)

### Community
- [React Native Community](https://github.com/react-native-community)
- [Expo Forums](https://forums.expo.dev/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/react-native)
