# AgriDirect Web - Agricultural Marketplace Platform

A comprehensive web application that connects farmers directly to buyers, providing AI-powered price predictions, agricultural guidance, and a transparent marketplace for agricultural transactions.

## 🌟 Features

### Core Functionality
- **Direct Market Access**: Connect farmers directly with buyers, eliminating middlemen
- **AI-Powered Price Prediction**: Advanced algorithms predict market prices using real-time data
- **OpenAI Agricultural Chatbot**: Expert farming advice and crop recommendations
- **Secure Authentication**: Firebase-based user authentication with role-based access
- **Responsive Design**: Modern, mobile-first UI built with React and Tailwind CSS

### Farmer Features
- Crop listing and management
- Order tracking and management
- AI price prediction for crops
- Dashboard with business analytics
- Direct communication with buyers

### Buyer Features
- Browse and search crops
- Advanced filtering options
- Order placement and tracking
- Price comparison tools
- Quality assessment guidance

### AI Features
- **Price Prediction**: Machine learning models predict crop prices based on market trends
- **Agricultural Assistant**: OpenAI-powered chatbot with domain-specific knowledge
- **Market Insights**: Real-time market trends and recommendations
- **Crop Recommendations**: AI suggests optimal crops based on location and conditions

## 🚀 Technology Stack

### Frontend
- **React 18** - Modern UI library
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Firebase Admin SDK** - Database and authentication
- **OpenAI API** - AI chatbot integration
- **JWT** - Token-based authentication
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Database
- **Firebase Firestore** - NoSQL document database
- **Firebase Authentication** - User management

### AI & External Services
- **OpenAI GPT-3.5-turbo** - Agricultural chatbot
- **Custom Price Prediction Algorithm** - Market analysis

## 📁 Project Structure

```
AgriDirect Web/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Auth, Theme)
│   │   ├── pages/          # Page components
│   │   ├── config/         # Configuration files
│   │   └── App.js          # Main app component
│   └── package.json
├── server/                 # Node.js backend
│   ├── routes/             # API route handlers
│   ├── middleware/         # Custom middleware
│   ├── config/             # Configuration files
│   └── index.js            # Server entry point
└── package.json            # Root package.json
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase project
- OpenAI API key

### 1. Clone the Repository
```bash
git clone <repository-url>
cd agridirect-web
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (client + server)
npm run install-all
```

### 3. Environment Configuration

#### Backend (.env in server directory)
```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/your-service-account%40your-project.iam.gserviceaccount.com

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key
```

#### Frontend (.env in client directory)
```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id

# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Firebase Setup
1. Create a Firebase project
2. Enable Authentication (Email/Password)
3. Create a Firestore database
4. Generate service account credentials
5. Add Firebase config to environment variables

### 5. Run the Application
```bash
# Development mode (runs both client and server)
npm run dev

# Or run separately:
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## 🔧 Available Scripts

### Root Level
- `npm run dev` - Start both client and server in development mode
- `npm run install-all` - Install dependencies for all packages
- `npm run build` - Build the client for production

### Client (React)
- `npm start` - Start React development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Server (Node.js)
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Farmer Routes
- `POST /api/farmer/crops` - Add new crop listing
- `GET /api/farmer/crops` - Get farmer's crops
- `PUT /api/farmer/crops/:id` - Update crop listing
- `DELETE /api/farmer/crops/:id` - Delete crop listing
- `GET /api/farmer/orders` - Get farmer's orders
- `GET /api/farmer/dashboard` - Get dashboard stats

### Buyer Routes
- `GET /api/buyer/crops` - Browse available crops
- `GET /api/buyer/crops/:id` - Get crop details
- `POST /api/buyer/orders` - Place order
- `GET /api/buyer/orders` - Get buyer's orders
- `GET /api/buyer/dashboard` - Get dashboard stats

### AI Routes
- `POST /api/ai/predict-price` - Get price prediction
- `GET /api/ai/market-trends/:category` - Get market trends
- `GET /api/ai/recommendations` - Get crop recommendations

### Chat Routes
- `POST /api/chat/message` - Send message to AI assistant
- `GET /api/chat/history` - Get chat history
- `GET /api/chat/quick-responses` - Get quick response templates

## 🤖 AI Features

### Price Prediction
The AI price prediction system uses multiple factors:
- Historical market data
- Seasonal trends
- Location-based pricing
- Quality grades
- Organic certification
- Supply and demand metrics

### Agricultural Chatbot
The OpenAI-powered chatbot provides:
- Crop cultivation advice
- Irrigation techniques
- Fertilizer recommendations
- Market trend insights
- Pest and disease control
- Sustainable farming practices

## 🔒 Security Features

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet security headers
- Firebase security rules

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes and orientations

## 🚀 Deployment

### Frontend (React)
```bash
cd client
npm run build
# Deploy the 'build' folder to your hosting service
```

### Backend (Node.js)
```bash
cd server
npm install --production
# Deploy to your server (Heroku, AWS, DigitalOcean, etc.)
```

### Environment Variables
Make sure to set all required environment variables in your production environment.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for providing the AI chatbot capabilities
- Firebase for authentication and database services
- React and Tailwind CSS communities for excellent documentation
- The agricultural community for inspiration and feedback

## 📞 Support

For support, email support@agridirect.com or join our Slack channel.

---

**AgriDirect Web** - Revolutionizing agriculture through technology 🌱
