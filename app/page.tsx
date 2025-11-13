'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'

const MapComponent = dynamic(() => import('../components/MapComponent'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-gray-100">Loading map...</div>
})

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface Location {
  lat: number
  lng: number
  name: string
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Welcome to ChatPTAtlas! Ask me about any location in the world, and I\'ll show it to you on the map.',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const extractLocation = (text: string): Location | null => {
    const lowerText = text.toLowerCase()

    const locations: Record<string, Location> = {
      'paris': { lat: 48.8566, lng: 2.3522, name: 'Paris, France' },
      'london': { lat: 51.5074, lng: -0.1278, name: 'London, UK' },
      'new york': { lat: 40.7128, lng: -74.0060, name: 'New York, USA' },
      'tokyo': { lat: 35.6762, lng: 139.6503, name: 'Tokyo, Japan' },
      'sydney': { lat: -33.8688, lng: 151.2093, name: 'Sydney, Australia' },
      'rome': { lat: 41.9028, lng: 12.4964, name: 'Rome, Italy' },
      'berlin': { lat: 52.5200, lng: 13.4050, name: 'Berlin, Germany' },
      'barcelona': { lat: 41.3851, lng: 2.1734, name: 'Barcelona, Spain' },
      'dubai': { lat: 25.2048, lng: 55.2708, name: 'Dubai, UAE' },
      'singapore': { lat: 1.3521, lng: 103.8198, name: 'Singapore' },
      'san francisco': { lat: 37.7749, lng: -122.4194, name: 'San Francisco, USA' },
      'los angeles': { lat: 34.0522, lng: -118.2437, name: 'Los Angeles, USA' },
      'chicago': { lat: 41.8781, lng: -87.6298, name: 'Chicago, USA' },
      'miami': { lat: 25.7617, lng: -80.1918, name: 'Miami, USA' },
      'seattle': { lat: 47.6062, lng: -122.3321, name: 'Seattle, USA' },
      'amsterdam': { lat: 52.3676, lng: 4.9041, name: 'Amsterdam, Netherlands' },
      'moscow': { lat: 55.7558, lng: 37.6173, name: 'Moscow, Russia' },
      'istanbul': { lat: 41.0082, lng: 28.9784, name: 'Istanbul, Turkey' },
      'cairo': { lat: 30.0444, lng: 31.2357, name: 'Cairo, Egypt' },
      'mumbai': { lat: 19.0760, lng: 72.8777, name: 'Mumbai, India' },
      'beijing': { lat: 39.9042, lng: 116.4074, name: 'Beijing, China' },
      'shanghai': { lat: 31.2304, lng: 121.4737, name: 'Shanghai, China' },
      'hong kong': { lat: 22.3193, lng: 114.1694, name: 'Hong Kong' },
      'bangkok': { lat: 13.7563, lng: 100.5018, name: 'Bangkok, Thailand' },
      'seoul': { lat: 37.5665, lng: 126.9780, name: 'Seoul, South Korea' },
      'mexico city': { lat: 19.4326, lng: -99.1332, name: 'Mexico City, Mexico' },
      'toronto': { lat: 43.6532, lng: -79.3832, name: 'Toronto, Canada' },
      'vancouver': { lat: 49.2827, lng: -123.1207, name: 'Vancouver, Canada' },
      'rio de janeiro': { lat: -22.9068, lng: -43.1729, name: 'Rio de Janeiro, Brazil' },
      'sao paulo': { lat: -23.5505, lng: -46.6333, name: 'São Paulo, Brazil' },
      'buenos aires': { lat: -34.6037, lng: -58.3816, name: 'Buenos Aires, Argentina' },
      'lisbon': { lat: 38.7223, lng: -9.1393, name: 'Lisbon, Portugal' },
      'vienna': { lat: 48.2082, lng: 16.3738, name: 'Vienna, Austria' },
      'prague': { lat: 50.0755, lng: 14.4378, name: 'Prague, Czech Republic' },
      'athens': { lat: 37.9838, lng: 23.7275, name: 'Athens, Greece' },
      'stockholm': { lat: 59.3293, lng: 18.0686, name: 'Stockholm, Sweden' },
      'copenhagen': { lat: 55.6761, lng: 12.5683, name: 'Copenhagen, Denmark' },
      'oslo': { lat: 59.9139, lng: 10.7522, name: 'Oslo, Norway' },
      'helsinki': { lat: 60.1699, lng: 24.9384, name: 'Helsinki, Finland' },
      'dublin': { lat: 53.3498, lng: -6.2603, name: 'Dublin, Ireland' },
      'edinburgh': { lat: 55.9533, lng: -3.1883, name: 'Edinburgh, Scotland' },
      'madrid': { lat: 40.4168, lng: -3.7038, name: 'Madrid, Spain' },
      'venice': { lat: 45.4408, lng: 12.3155, name: 'Venice, Italy' },
      'florence': { lat: 43.7696, lng: 11.2558, name: 'Florence, Italy' },
      'milan': { lat: 45.4642, lng: 9.1900, name: 'Milan, Italy' },
      'zurich': { lat: 47.3769, lng: 8.5417, name: 'Zurich, Switzerland' },
      'geneva': { lat: 46.2044, lng: 6.1432, name: 'Geneva, Switzerland' },
      'brussels': { lat: 50.8503, lng: 4.3517, name: 'Brussels, Belgium' },
      'budapest': { lat: 47.4979, lng: 19.0402, name: 'Budapest, Hungary' },
      'warsaw': { lat: 52.2297, lng: 21.0122, name: 'Warsaw, Poland' },
      'melbourne': { lat: -37.8136, lng: 144.9631, name: 'Melbourne, Australia' },
      'auckland': { lat: -36.8485, lng: 174.7633, name: 'Auckland, New Zealand' },
      'cape town': { lat: -33.9249, lng: 18.4241, name: 'Cape Town, South Africa' },
      'nairobi': { lat: -1.2921, lng: 36.8219, name: 'Nairobi, Kenya' },
      'eiffel tower': { lat: 48.8584, lng: 2.2945, name: 'Eiffel Tower, Paris' },
      'statue of liberty': { lat: 40.6892, lng: -74.0445, name: 'Statue of Liberty, New York' },
      'colosseum': { lat: 41.8902, lng: 12.4922, name: 'Colosseum, Rome' },
      'taj mahal': { lat: 27.1751, lng: 78.0421, name: 'Taj Mahal, India' },
      'great wall': { lat: 40.4319, lng: 116.5704, name: 'Great Wall of China' },
      'machu picchu': { lat: -13.1631, lng: -72.5450, name: 'Machu Picchu, Peru' },
      'pyramids': { lat: 29.9792, lng: 31.1342, name: 'Pyramids of Giza, Egypt' },
      'mount everest': { lat: 27.9881, lng: 86.9250, name: 'Mount Everest' },
      'grand canyon': { lat: 36.1069, lng: -112.1129, name: 'Grand Canyon, USA' },
      'niagara falls': { lat: 43.0896, lng: -79.0849, name: 'Niagara Falls' }
    }

    for (const [key, location] of Object.entries(locations)) {
      if (lowerText.includes(key)) {
        return location
      }
    }

    return null
  }

  const generateResponse = (userMessage: string): string => {
    const location = extractLocation(userMessage)

    if (location) {
      const responses = [
        `Great choice! ${location.name} is a fascinating place. I've marked it on the map for you. What would you like to know about it?`,
        `${location.name}! I've centered the map there. It's an amazing location with rich history and culture.`,
        `Showing you ${location.name} on the map now! Feel free to zoom in and explore the area.`,
        `${location.name} is now displayed on the map. Would you like to know more about nearby attractions?`,
        `I've located ${location.name} for you! Take a look at the map and let me know if you'd like to explore other places nearby.`
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }

    const greetings = ['hello', 'hi', 'hey', 'greetings']
    if (greetings.some(g => userMessage.toLowerCase().includes(g))) {
      return 'Hello! I\'m here to help you explore the world. Just mention any city or landmark, and I\'ll show it to you on the map!'
    }

    if (userMessage.toLowerCase().includes('how') && userMessage.toLowerCase().includes('work')) {
      return 'Simply type the name of any city or famous landmark, and I\'ll display it on the interactive map. Try asking about Paris, Tokyo, the Eiffel Tower, or any place you\'re curious about!'
    }

    if (userMessage.toLowerCase().includes('thank')) {
      return 'You\'re welcome! Feel free to explore more locations anytime.'
    }

    return 'I can help you explore locations around the world! Try asking me about cities like Paris, New York, Tokyo, or famous landmarks like the Eiffel Tower, Taj Mahal, or Grand Canyon. Just mention a place name!'
  }

  const handleSend = () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])

    const location = extractLocation(input)
    if (location) {
      setSelectedLocation(location)
    }

    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateResponse(input),
        timestamp: new Date()
      }
      setMessages(prev => [...prev, assistantMessage])
    }, 500)

    setInput('')
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Chat Panel */}
      <div className="w-1/2 flex flex-col bg-white border-r border-gray-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600">
          <h1 className="text-2xl font-bold text-white">ChatPTAtlas</h1>
          <p className="text-blue-100 text-sm">Explore the world through conversation</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p className={`text-xs mt-1 ${
                  message.role === 'user' ? 'text-blue-200' : 'text-gray-500'
                }`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about any location..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            />
            <button
              onClick={handleSend}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Send
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Try: "Show me Paris", "Where is the Eiffel Tower?", "Take me to Tokyo"
          </p>
        </div>
      </div>

      {/* Map Panel */}
      <div className="w-1/2 relative">
        <MapComponent location={selectedLocation} />
      </div>
    </div>
  )
}
