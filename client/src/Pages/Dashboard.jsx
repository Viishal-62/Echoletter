import { useState } from "react";
import { MessageCircle, X, Loader } from "lucide-react";
import { useAuth } from "../Apicalls/useAuthStore";
import { UserPreferencesForm } from "../Components/Userpreferences";
import { GradientText } from "../Components/GradiantText";

import { RecentActivityItem } from "../Components/RecentActivity";

const ChatWindow = ({ closeChat }) => (
  <div className="fixed bottom-28 right-8 w-80 h-[28rem] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col transition-transform duration-300 origin-bottom-right animate-slide-in">
    <div className="flex-shrink-0 p-4 bg-gray-50 rounded-t-2xl border-b border-gray-200 flex justify-between items-center">
      <div>
        <h3 className="font-bold font-heading text-gray-800">
          EchoNews Assistant
        </h3>
        <p className="text-xs text-green-500 flex items-center space-x-1.5">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
          <span>Online</span>
        </p>
      </div>
      <button onClick={closeChat} className="text-gray-400 hover:text-gray-700">
        <X className="w-5 h-5" />
      </button>
    </div>
    <div className="flex-grow p-4 space-y-4 overflow-y-auto">
      <div className="flex">
        <p className="p-3 bg-fuchsia-100 text-fuchsia-900 rounded-lg max-w-xs text-sm">
          Hi there! How can I help you generate a new briefing today?
        </p>
      </div>
      <div className="flex justify-end">
        <p className="p-3 bg-gray-200 text-gray-800 rounded-lg max-w-xs text-sm">
          Create a briefing on the latest AI hardware news.
        </p>
      </div>
      <div className="flex">
        <p className="p-3 bg-fuchsia-100 text-fuchsia-900 rounded-lg max-w-xs text-sm">
          Of course! I'm searching for articles now...
        </p>
      </div>
    </div>
    <div className="flex-shrink-0 p-2 border-t border-gray-200">
      <input
        type="text"
        placeholder="Type your message..."
        className="w-full text-sm bg-gray-100 border-transparent rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
      />
    </div>
  </div>
);

const ChatbotBubble = ({ onClick }) => (
  <button
    onClick={onClick}
    className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow-2xl shadow-fuchsia-500/40 flex items-center justify-center transform hover:scale-110 transition-transform duration-300"
  >
    <MessageCircle className="w-7 h-7" />
  </button>
);

// --- Main Dashboard Page ---
export default function DashboardPage() {
  const [isChatOpen, setChatOpen] = useState(false);

  const { user, logout } = useAuth();

  if (!user) {
    return <Loader className="animate-spin w-5 h-5" />;
  }

  return (
    <div className="relative min-h-screen bg-gray-100 text-gray-800 font-sans">
      <div className="flex flex-col h-screen">
        <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 overflow-y-auto">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-8 shadow-sm flex flex-col">
            <div className="flex-shrink-0">
              <h2 className="text-3xl font-bold font-heading mb-2">
                Welcome Back, <GradientText>{user?.name}</GradientText>
              </h2>
              <p className="text-gray-500 mb-8">
                Manage your preferences to get the perfect daily briefing.
              </p>
            </div>

            <UserPreferencesForm />
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col">
            <div className="flex justify-between">
              <h3 className="text-xl font-bold font-heading mb-4 flex-shrink-0">
                <GradientText>Recent Activity</GradientText>
              </h3>

              <button
                className="flex items-center gap-2  text-fuchsia-700 text-xs rounded-lg transition-colors duration-200"
                onClick={logout}
              >
                <span>निकास द्वार</span>
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto -mr-2 pr-2">
              <RecentActivityItem />
            </div>
          </div>
        </main>
      </div>

      {isChatOpen ? (
        <ChatWindow closeChat={() => setChatOpen(false)} />
      ) : (
        <ChatbotBubble onClick={() => setChatOpen(true)} />
      )}
    </div>
  );
}
