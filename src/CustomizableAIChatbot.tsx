import React, { useState, useEffect, useRef } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Label } from './components/ui/label';
import { Mic, MicOff, Send, Settings, Download, Upload, Trash2, Volume2, VolumeX, Sun, Cloud, Newspaper, Calculator } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatSettings {
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  voiceEnabled: boolean;
  voiceId: string;
  autoSpeak: boolean;
}

interface ExternalService {
  name: string;
  enabled: boolean;
  description: string;
}

interface LearningData {
  patterns: Record<string, number>;
  suggestions: string[];
  userPreferences: Record<string, any>;
  keystrokePatterns: Record<string, number>;
  contextualLearning: Record<string, string[]>;
}

interface UserBehavior {
  commonPhrases: string[];
  programmingLanguages: string[];
  topicInterests: string[];
  codingPatterns: string[];
}

const CustomizableAIChatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [settings, setSettings] = useState<ChatSettings>({
    model: 'openrouter/claude-sonnet-4',
    systemPrompt: 'You are Tech-Net AI, an advanced coding assistant and software development expert. You excel at writing, debugging, and explaining complex code in any programming language including Python, JavaScript, TypeScript, Java, C++, C#, Go, Rust, PHP, Ruby, Swift, Kotlin, and more. You can create full applications, solve algorithmic problems, review code, suggest optimizations, and explain programming concepts clearly. Always provide complete, working code solutions with proper error handling, comments, and best practices. You can work with any framework, library, or technology stack.',
    temperature: 0.7,
    maxTokens: 2000,
    voiceEnabled: true,
    voiceId: 'JBFqnCBsd6RMkjVDRZzb',
    autoSpeak: false
  });
  const [externalServices, setExternalServices] = useState<ExternalService[]>([
    { name: 'Code Analysis', enabled: true, description: 'Analyze and review code quality' },
    { name: 'Documentation', enabled: true, description: 'Generate code documentation' },
    { name: 'Testing', enabled: true, description: 'Create unit tests and test cases' },
    { name: 'Optimization', enabled: true, description: 'Suggest code optimizations' },
    { name: 'Security', enabled: true, description: 'Check for security vulnerabilities' },
    { name: 'Calculator', enabled: true, description: 'Perform mathematical calculations' }
  ]);

  const [learningData, setLearningData] = useState<LearningData>(() => {
    try {
      const saved = localStorage.getItem('technet-learning-data');
      return saved ? JSON.parse(saved) : {
        patterns: {},
        suggestions: [],
        userPreferences: {},
        keystrokePatterns: {},
        contextualLearning: {}
      };
    } catch {
      return {
        patterns: {},
        suggestions: [],
        userPreferences: {},
        keystrokePatterns: {},
        contextualLearning: {}
      };
    }
  });

  const [userBehavior, setUserBehavior] = useState<UserBehavior>(() => {
    try {
      const saved = localStorage.getItem('technet-user-behavior');
      return saved ? JSON.parse(saved) : {
        commonPhrases: [],
        programmingLanguages: [],
        topicInterests: [],
        codingPatterns: []
      };
    } catch {
      return {
        commonPhrases: [],
        programmingLanguages: [],
        topicInterests: [],
        codingPatterns: []
      };
    }
  });

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [keystrokeBuffer, setKeystrokeBuffer] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const learningIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const keystrokeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const availableModels = [
    { id: 'openrouter/claude-sonnet-4', name: 'Claude Sonnet 4 (Default)', provider: 'Anthropic' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
    { id: 'o3-mini', name: 'o3 Mini', provider: 'OpenAI' },
    { id: 'google/gemini-2.5-pro-preview', name: 'Gemini 2.5 Pro', provider: 'Google' },
    { id: 'grok-3-beta', name: 'Grok 3 Beta', provider: 'xAI' },
    { id: 'deepseek-v3', name: 'DeepSeek V3', provider: 'DeepSeek' },
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' }
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save learning data to localStorage
  useEffect(() => {
    localStorage.setItem('technet-learning-data', JSON.stringify(learningData));
  }, [learningData]);

  useEffect(() => {
    localStorage.setItem('technet-user-behavior', JSON.stringify(userBehavior));
  }, [userBehavior]);

  // Learn from user input patterns
  useEffect(() => {
    if (inputMessage.length > 2) {
      const timeout = setTimeout(() => {
        learnFromKeystroke(inputMessage);
        generateSmartSuggestions(inputMessage);
      }, 300);

      return () => clearTimeout(timeout);
    }
  }, [inputMessage]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Machine Learning Functions
  const learnFromKeystroke = (input: string) => {
    const words = input.toLowerCase().split(/\s+/);
    const patterns = { ...learningData.patterns };

    // Learn word patterns
    words.forEach(word => {
      if (word.length > 2) {
        patterns[word] = (patterns[word] || 0) + 1;
      }
    });

    // Learn keystroke patterns
    const keystrokePatterns = { ...learningData.keystrokePatterns };
    for (let i = 0; i < input.length - 1; i++) {
      const pair = input.substring(i, i + 2);
      keystrokePatterns[pair] = (keystrokePatterns[pair] || 0) + 1;
    }

    setLearningData(prev => ({
      ...prev,
      patterns,
      keystrokePatterns
    }));
  };

  const learnFromMessage = (message: string, isUser: boolean) => {
    if (!isUser) return;

    const words = message.toLowerCase().split(/\s+/);
    const newBehavior = { ...userBehavior };

    // Detect programming languages
    const progLangs = ['javascript', 'python', 'java', 'react', 'typescript', 'c++', 'php', 'ruby', 'go', 'rust'];
    progLangs.forEach(lang => {
      if (message.toLowerCase().includes(lang) && !newBehavior.programmingLanguages.includes(lang)) {
        newBehavior.programmingLanguages.push(lang);
      }
    });

    // Learn common phrases
    const phrases = message.split(/[.!?]+/).map(p => p.trim()).filter(p => p.length > 10);
    phrases.forEach(phrase => {
      if (!newBehavior.commonPhrases.includes(phrase)) {
        newBehavior.commonPhrases.push(phrase);
        if (newBehavior.commonPhrases.length > 20) {
          newBehavior.commonPhrases.shift();
        }
      }
    });

    // Detect coding patterns
    const codeKeywords = ['function', 'class', 'const', 'let', 'var', 'if', 'for', 'while', 'return'];
    codeKeywords.forEach(keyword => {
      if (message.toLowerCase().includes(keyword) && !newBehavior.codingPatterns.includes(keyword)) {
        newBehavior.codingPatterns.push(keyword);
      }
    });

    setUserBehavior(newBehavior);

    // Update contextual learning
    setLearningData(prev => {
      const contextualLearning = { ...prev.contextualLearning };
      words.forEach(word => {
        if (word.length > 3) {
          const context = words.filter(w => w !== word).slice(0, 5);
          contextualLearning[word] = [...new Set([...(contextualLearning[word] || []), ...context])];
        }
      });
      return { ...prev, contextualLearning };
    });
  };

  const generateSmartSuggestions = (input: string) => {
    const suggestions: string[] = [];
    const inputLower = input.toLowerCase();

    // Pattern-based suggestions
    Object.entries(learningData.patterns)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .forEach(([pattern]) => {
        if (pattern.startsWith(inputLower) && pattern !== inputLower) {
          suggestions.push(pattern);
        }
      });

    // Context-aware suggestions
    const words = inputLower.split(/\s+/);
    const lastWord = words[words.length - 1];
    if (learningData.contextualLearning[lastWord]) {
      learningData.contextualLearning[lastWord].slice(0, 3).forEach(suggestion => {
        if (!suggestions.includes(suggestion)) {
          suggestions.push(suggestion);
        }
      });
    }

    // User behavior based suggestions
    if (inputLower.includes('code') || inputLower.includes('function')) {
      userBehavior.programmingLanguages.forEach(lang => {
        if (!suggestions.includes(`${lang} example`)) {
          suggestions.push(`${lang} example`);
        }
      });
    }

    setSuggestions(suggestions.slice(0, 5));
    setShowSuggestions(suggestions.length > 0);
  };

  const applySuggestion = (suggestion: string) => {
    const words = inputMessage.split(/\s+/);
    const lastWord = words[words.length - 1];

    if (suggestion.startsWith(lastWord.toLowerCase())) {
      words[words.length - 1] = suggestion;
    } else {
      words.push(suggestion);
    }

    setInputMessage(words.join(' '));
    setShowSuggestions(false);
  };

  const processExternalServices = async (message: string) => {
    let processedMessage = message;
    let contextualInfo = '';

    // Code Analysis Service
    if (externalServices.find(s => s.name === 'Code Analysis' && s.enabled) &&
        (message.toLowerCase().includes('review') || message.toLowerCase().includes('analyze'))) {
      contextualInfo += '\n\n[CONTEXT: Focus on code quality, performance, and best practices in your analysis]';
    }

    // Documentation Service
    if (externalServices.find(s => s.name === 'Documentation' && s.enabled) &&
        (message.toLowerCase().includes('document') || message.toLowerCase().includes('comment'))) {
      contextualInfo += '\n\n[CONTEXT: Generate comprehensive documentation with clear examples and explanations]';
    }

    // Testing Service
    if (externalServices.find(s => s.name === 'Testing' && s.enabled) &&
        (message.toLowerCase().includes('test') || message.toLowerCase().includes('unit test'))) {
      contextualInfo += '\n\n[CONTEXT: Create comprehensive test cases covering edge cases and error scenarios]';
    }

    // Optimization Service
    if (externalServices.find(s => s.name === 'Optimization' && s.enabled) &&
        (message.toLowerCase().includes('optimize') || message.toLowerCase().includes('performance'))) {
      contextualInfo += '\n\n[CONTEXT: Focus on performance improvements, memory efficiency, and algorithmic optimizations]';
    }

    // Security Service
    if (externalServices.find(s => s.name === 'Security' && s.enabled) &&
        (message.toLowerCase().includes('security') || message.toLowerCase().includes('vulnerabilit'))) {
      contextualInfo += '\n\n[CONTEXT: Identify security vulnerabilities, suggest secure coding practices, and implement proper validation]';
    }

    // Calculator Service
    if (externalServices.find(s => s.name === 'Calculator' && s.enabled)) {
      const mathRegex = /(\d+(?:\.\d+)?)\s*([+\-*/])\s*(\d+(?:\.\d+)?)/g;
      const matches = message.match(mathRegex);
      if (matches) {
        matches.forEach(match => {
          try {
            const result = eval(match);
            processedMessage += `\n\nCalculation: ${match} = ${result}`;
          } catch (e) {
            // Ignore calculation errors
          }
        });
      }
    }

    return processedMessage + contextualInfo;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    // Learn from user message
    learnFromMessage(inputMessage, true);

    setInputMessage('');
    setIsLoading(true);
    setShowSuggestions(false);

    try {
      const processedInput = await processExternalServices(inputMessage);

      // Enhanced system prompt with learned preferences
      const enhancedSystemPrompt = `${settings.systemPrompt}

LEARNED USER PREFERENCES:
- Preferred Programming Languages: ${userBehavior.programmingLanguages.join(', ') || 'None detected yet'}
- Common Coding Patterns: ${userBehavior.codingPatterns.join(', ') || 'None detected yet'}
- Recent Topics: ${Object.keys(learningData.patterns).slice(0, 5).join(', ') || 'None yet'}

Please tailor your responses based on these learned preferences and provide more personalized coding assistance.`;

      const response = await fetch('https://oi-server.onrender.com/chat/completions', {
        method: 'POST',
        headers: {
          'customerId': 'cus_SQEdWzRr6FiGMC',
          'Content-Type': 'application/json',
          'Authorization': 'Bearer xxx'
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            { role: 'system', content: enhancedSystemPrompt },
            ...messages.map(msg => ({ role: msg.role, content: msg.content })),
            { role: 'user', content: processedInput }
          ],
          temperature: settings.temperature,
          max_tokens: settings.maxTokens
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.choices[0].message.content,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Auto-speak if enabled
      if (settings.voiceEnabled && settings.autoSpeak) {
        await speakText(assistantMessage.content);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const startListening = () => {
    if (recognitionRef.current && settings.voiceEnabled) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const speakText = async (text: string) => {
    if (!settings.voiceEnabled) return;

    setIsSpeaking(true);
    try {
      const response = await fetch(`https://elevenlabs-proxy-server-lipn.onrender.com/v1/text-to-speech/${settings.voiceId}`, {
        method: 'POST',
        headers: {
          'customerId': 'cus_SQEdWzRr6FiGMC',
          'Content-Type': 'application/json',
          'Authorization': 'Bearer xxx',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.5, similarity_boost: 0.8 }
        })
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        audio.onended = () => {
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
        };
        audio.play();
      }
    } catch (error) {
      console.error('Error with text-to-speech:', error);
      setIsSpeaking(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const exportChat = () => {
    const chatData = {
      messages,
      settings,
      exportDate: new Date().toISOString()
    };
    const dataStr = JSON.stringify(chatData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-export-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importChat = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.messages) {
            setMessages(data.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            })));
          }
          if (data.settings) {
            setSettings(data.settings);
          }
        } catch (error) {
          console.error('Error importing chat:', error);
        }
      };
      reader.readAsText(file);
    }
    event.target.value('');
  };

  const toggleService = (serviceName: string) => {
    setExternalServices(prev =>
      prev.map(service =>
        service.name === serviceName
          ? { ...service, enabled: !service.enabled }
          : service
      )
    );
  };

  const downloadFile = (content: string, filename: string, mimeType: string = 'text/plain') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadText = (text: string) => {
    const filename = `text-export-${Date.now()}.txt`;
    downloadFile(text, filename, 'text/plain');
  };

  const downloadCode = (text: string) => {
    // Extract code blocks from the text
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const codeBlocks: { language: string; code: string }[] = [];
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      const language = match[1] || 'txt';
      const code = match[2].trim();
      codeBlocks.push({ language, code });
    }

    if (codeBlocks.length === 0) {
      // No code blocks found, download as text
      downloadText(text);
      return;
    }

    // Download each code block as a separate file
    codeBlocks.forEach((block, index) => {
      const extension = getFileExtension(block.language);
      const filename = `code-${index + 1}-${Date.now()}.${extension}`;
      const mimeType = getMimeType(block.language);
      downloadFile(block.code, filename, mimeType);
    });
  };

  const getFileExtension = (language: string): string => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      csharp: 'cs',
      cpp: 'cpp',
      c: 'c',
      go: 'go',
      rust: 'rs',
      php: 'php',
      ruby: 'rb',
      html: 'html',
      css: 'css',
      json: 'json',
      xml: 'xml',
      yaml: 'yaml',
      sql: 'sql',
      bash: 'sh',
      shell: 'sh',
      powershell: 'ps1'
    };
    return extensions[language.toLowerCase()] || 'txt';
  };

  const getMimeType = (language: string): string => {
    const mimeTypes: Record<string, string> = {
      javascript: 'application/javascript',
      typescript: 'application/typescript',
      python: 'text/x-python',
      java: 'text/x-java-source',
      html: 'text/html',
      css: 'text/css',
      json: 'application/json',
      xml: 'application/xml',
      yaml: 'application/x-yaml'
    };
    return mimeTypes[language.toLowerCase()] || 'text/plain';
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Chat Area */}
          <div className="lg:col-span-3">
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Tech-Net AI Chatbot</CardTitle>
                    <CardDescription>
                      Using {availableModels.find(m => m.id === settings.model)?.name || settings.model}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={exportChat}
                      disabled={messages.length === 0}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => document.getElementById('import-file')?.click()}
                    >
                      <Upload className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearChat}
                      disabled={messages.length === 0}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSettings(!showSettings)}
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col overflow-hidden">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <div className="text-center">
                        <h3 className="text-lg font-medium mb-2">Welcome to Tech-Net AI Chatbot!</h3>
                        <p className="text-sm">Start a conversation by typing a message below.</p>
                        <div className="mt-4 space-y-2 max-w-lg mx-auto text-xs">
                          <p className="text-center text-muted-foreground">Specialized in:</p>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-center p-2 bg-muted rounded">
                              <div className="font-medium">Full-Stack Development</div>
                              <div className="text-xs opacity-70">React, Node.js, Python, Java</div>
                            </div>
                            <div className="text-center p-2 bg-muted rounded">
                              <div className="font-medium">Algorithm Design</div>
                              <div className="text-xs opacity-70">Data structures, optimization</div>
                            </div>
                            <div className="text-center p-2 bg-muted rounded">
                              <div className="font-medium">Code Review</div>
                              <div className="text-xs opacity-70">Best practices, security</div>
                            </div>
                            <div className="text-center p-2 bg-muted rounded">
                              <div className="font-medium">Testing & Debugging</div>
                              <div className="text-xs opacity-70">Unit tests, error handling</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] p-3 rounded-lg ${
                            message.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                          {message.role === 'assistant' && settings.voiceEnabled && (
                            <div className="flex gap-2 mt-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => speakText(message.content)}
                                className="h-6 px-2"
                                disabled={isSpeaking}
                              >
                                {isSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => downloadCode(message.content)}
                                className="h-6 px-2"
                              >
                                <Download className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-muted text-muted-foreground p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
                          <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-75"></div>
                          <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-150"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <div className="relative">
                      <Input
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            sendMessage();
                          } else if (e.key === 'Tab' && suggestions.length > 0) {
                            e.preventDefault();
                            applySuggestion(suggestions[0]);
                          }
                        }}
                        onFocus={() => inputMessage && setShowSuggestions(suggestions.length > 0)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        placeholder="Type your message... (Tab to accept suggestion)"
                        disabled={isLoading}
                        className="pr-12"
                      />

                      {/* Smart Suggestions Dropdown */}
                      {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                          {suggestions.map((suggestion, index) => (
                            <div
                              key={index}
                              className="px-3 py-2 hover:bg-muted cursor-pointer text-sm border-b border-border last:border-b-0"
                              onClick={() => applySuggestion(suggestion)}
                            >
                              <div className="font-medium text-foreground">{suggestion}</div>
                              <div className="text-xs text-muted-foreground">
                                Used {learningData.patterns[suggestion] || 1} times
                              </div>
                            </div>
                          ))}
                          <div className="px-3 py-1 text-xs text-muted-foreground bg-muted/50">
                            Press Tab to accept • Click to select
                          </div>
                        </div>
                      )}
                    </div>
                    {settings.voiceEnabled && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1 h-8 w-8 p-0"
                        onClick={isListening ? stopListening : startListening}
                        disabled={isLoading}
                      >
                        {isListening ? <MicOff className="w-4 h-4 text-destructive" /> : <Mic className="w-4 h-4" />}
                      </Button>
                    )}
                  </div>
                  <Button onClick={sendMessage} disabled={!inputMessage.trim() || isLoading}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Settings Panel */}
          <div className={`lg:col-span-1 ${showSettings ? 'block' : 'hidden lg:block'}`}>
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>Customize your Tech-Net AI chatbot</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Model Selection */}
                <div className="space-y-2">
                  <Label htmlFor="model">AI Model</Label>
                  <Select
                    value={settings.model}
                    onValueChange={(value) => setSettings(prev => ({ ...prev, model: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableModels.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          <div className="flex flex-col">
                            <span>{model.name}</span>
                            <span className="text-xs text-muted-foreground">{model.provider}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* System Prompt */}
                <div className="space-y-2">
                  <Label htmlFor="system-prompt">System Prompt</Label>
                  <Textarea
                    id="system-prompt"
                    value={settings.systemPrompt}
                    onChange={(e) => setSettings(prev => ({ ...prev, systemPrompt: e.target.value }))}
                    rows={3}
                    className="text-sm"
                  />
                </div>

                {/* Temperature */}
                <div className="space-y-2">
                  <Label htmlFor="temperature">Temperature: {settings.temperature}</Label>
                  <input
                    id="temperature"
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.temperature}
                    onChange={(e) => setSettings(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                    className="w-full"
                  />
                </div>

                {/* Max Tokens */}
                <div className="space-y-2">
                  <Label htmlFor="max-tokens">Max Tokens</Label>
                  <Input
                    id="max-tokens"
                    type="number"
                    value={settings.maxTokens}
                    onChange={(e) => setSettings(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                    min="100"
                    max="8000"
                  />
                  <p className="text-xs text-muted-foreground">Higher values allow for longer code responses</p>
                </div>

                {/* Voice Settings */}
                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="voice-enabled">Voice Features</Label>
                    <input
                      id="voice-enabled"
                      type="checkbox"
                      checked={settings.voiceEnabled}
                      onChange={(e) => setSettings(prev => ({ ...prev, voiceEnabled: e.target.checked }))}
                    />
                  </div>

                  {settings.voiceEnabled && (
                    <>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-speak">Auto Speak</Label>
                        <input
                          id="auto-speak"
                          type="checkbox"
                          checked={settings.autoSpeak}
                          onChange={(e) => setSettings(prev => ({ ...prev, autoSpeak: e.target.checked }))}
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Learning Analytics */}
                <div className="space-y-3 border-t pt-4">
                  <Label>Learning Analytics</Label>
                  <div className="space-y-2 text-xs">
                    <div className="bg-muted p-2 rounded">
                      <div className="font-medium">Patterns Learned</div>
                      <div className="text-muted-foreground">{Object.keys(learningData.patterns).length} unique words</div>
                    </div>
                    <div className="bg-muted p-2 rounded">
                      <div className="font-medium">Preferred Languages</div>
                      <div className="text-muted-foreground">
                        {userBehavior.programmingLanguages.slice(0, 3).join(', ') || 'Learning...'}
                      </div>
                    </div>
                    <div className="bg-muted p-2 rounded">
                      <div className="font-medium">Keystroke Patterns</div>
                      <div className="text-muted-foreground">{Object.keys(learningData.keystrokePatterns).length} combinations</div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLearningData({
                        patterns: {},
                        suggestions: [],
                        userPreferences: {},
                        keystrokePatterns: {},
                        contextualLearning: {}
                      });
                      setUserBehavior({
                        commonPhrases: [],
                        programmingLanguages: [],
                        topicInterests: [],
                        codingPatterns: []
                      });
                      localStorage.removeItem('technet-learning-data');
                      localStorage.removeItem('technet-user-behavior');
                    }}
                    className="w-full text-xs"
                  >
                    Reset Learning Data
                  </Button>
                </div>

                {/* Coding Services */}
                <div className="space-y-3 border-t pt-4">
                  <Label>Coding Services</Label>
                  {externalServices.map((service) => (
                    <div key={service.name} className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-sm font-medium">{service.name}</div>
                        <div className="text-xs text-muted-foreground">{service.description}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={service.enabled}
                        onChange={() => toggleService(service.name)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Hidden file input for import */}
      <input
        id="import-file"
        type="file"
        accept=".json"
        onChange={importChat}
        className="hidden"
      />
    </div>
  );
};

export default CustomizableAIChatbot;
