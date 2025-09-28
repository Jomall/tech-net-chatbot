# Tech-Net AI Chatbot

A sophisticated, customizable AI chatbot built with React, TypeScript, and Tailwind CSS. Features advanced machine learning capabilities, voice interaction, and intelligent code generation.

## 🚀 Features

### Core Functionality
- **Multi-Model AI Integration**: Support for Claude, GPT-4, Gemini, and other leading AI models
- **Real-time Chat Interface**: Modern, responsive UI with message history
- **Voice Input/Output**: Speech-to-text and text-to-speech capabilities
- **Smart Code Download**: Automatically extracts and downloads code blocks with proper file extensions

### Machine Learning Features
- **Adaptive Learning**: Learns from user behavior and preferences
- **Smart Suggestions**: Context-aware autocomplete based on usage patterns
- **Programming Language Detection**: Automatically identifies preferred languages
- **Keystroke Pattern Analysis**: Learns typing patterns for better suggestions

### Customization Options
- **Model Selection**: Choose from multiple AI providers and models
- **System Prompts**: Fully customizable AI personality and behavior
- **Temperature Control**: Adjust response creativity (0.0 - 1.0)
- **Token Limits**: Control response length (100 - 8000 tokens)
- **Voice Settings**: Enable/disable voice features and auto-speak

### External Services
- **Code Analysis**: Enhanced code review capabilities
- **Documentation**: Automatic documentation generation
- **Testing**: Unit test creation and validation
- **Optimization**: Performance improvement suggestions
- **Security**: Vulnerability scanning and secure coding practices
- **Calculator**: Mathematical computation within chat

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **Icons**: Lucide React
- **State Management**: React Hooks
- **AI Integration**: RESTful API calls to various AI providers

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Jomall/tech-net-chatbot.git
   cd tech-net-chatbot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🎯 Usage

### Basic Chat
1. Type your message in the input field
2. Press Enter or click the Send button
3. Use Tab to accept smart suggestions

### Voice Interaction
1. Enable voice features in Settings
2. Click the microphone icon to start voice input
3. Responses can be played back using the speaker icon

### Code Download
1. Ask the AI to generate code
2. Click the download icon on any AI response
3. Code blocks are automatically extracted and downloaded with proper file extensions

### Settings Customization
- Access settings via the gear icon
- Adjust AI model, temperature, and token limits
- Configure voice settings and external services
- View learning analytics and reset data if needed

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# AI API endpoints and credentials
VITE_AI_API_URL=https://your-api-endpoint.com
VITE_AI_API_KEY=your-api-key
```

### Supported AI Models
- Claude Sonnet 4 (Anthropic)
- GPT-4o Mini (OpenAI)
- o3 Mini (OpenAI)
- Gemini 2.5 Pro (Google)
- Grok 3 Beta (xAI)
- DeepSeek V3 (DeepSeek)
- Claude 3.5 Sonnet (Anthropic)

## 📁 Project Structure

```
tech-net-chatbot/
├── src/
│   ├── components/
│   │   └── ui/           # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── card.tsx
│   │       ├── textarea.tsx
│   │       ├── select.tsx
│   │       └── label.tsx
│   ├── lib/
│   │   └── utils.ts     # Utility functions
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # React entry point
│   └── CustomizableAIChatbot.tsx # Main chatbot component
├── public/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## 🤖 AI Integration

The chatbot integrates with multiple AI providers through REST APIs. Current implementation uses:

- **Primary API**: `https://oi-server.onrender.com/chat/completions`
- **Voice API**: `https://elevenlabs-proxy-server-lipn.onrender.com/v1/text-to-speech`

## 🎨 UI Components

Built with shadcn/ui, a modern component library featuring:
- Accessible components
- Customizable styling
- Dark/light mode support
- Responsive design

## 📊 Learning Analytics

The chatbot includes machine learning features that:
- Track user programming language preferences
- Learn common phrases and coding patterns
- Analyze keystroke patterns
- Provide contextual suggestions
- Store learning data in localStorage

## 🔒 Security

- Client-side data storage only
- No sensitive data transmitted
- Secure API key handling
- Input validation and sanitization

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Deploy automatically on push
3. Environment variables configured in Vercel dashboard

### Netlify
1. Build command: `npm run build`
2. Publish directory: `dist`
3. Configure environment variables

### Manual Deployment
```bash
npm run build
# Deploy the dist/ folder to your hosting service
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful component library
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Lucide](https://lucide.dev/) for the icon library
- [Vite](https://vitejs.dev/) for the fast build tool

## 📞 Support

For questions or issues, please open an issue on GitHub or contact the maintainers.

---

**Built with ❤️ using React, TypeScript, and modern web technologies**
