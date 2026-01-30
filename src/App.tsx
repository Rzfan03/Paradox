import React, { useEffect, useRef, useState } from "react";
import {
  MeetingProvider,
  useMeeting,
  useParticipant,
  usePubSub,
} from "@videosdk.live/react-sdk";
import { authToken, createMeeting } from "./API";
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  LogOut, 
  Plus, 
  LogIn,
  Monitor,
  MonitorOff,
  Send,
  MessageSquare
} from "lucide-react";

function JoinScreen({ getMeetingAndToken, setUsername, username }: any) {
  const [meetingId, setMeetingId] = useState<string | undefined>();
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-mono">
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 p-6">
        <div className="flex flex-col mb-6">
          <h1 className="text-zinc-100 text-lg font-bold tracking-tighter uppercase">// Paradox</h1>
          <span className="text-zinc-500 text-sm">Simple Meeting Website</span>
        </div>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Enter Meeting ID"
            className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-600 transition-all placeholder:text-zinc-700"
            onChange={(e) => setMeetingId(e.target.value)}
          />
          <input
            type="text"
            placeholder="Enter Your Name"
            value={username}
            className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-600 transition-all placeholder:text-zinc-700"
            onChange={(e) => setUsername(e.target.value)}
          />
          <button 
            disabled={!username}
            onClick={() => getMeetingAndToken(meetingId)}
            className="w-full bg-zinc-100 hover:bg-zinc-300 disabled:bg-zinc-700 disabled:text-zinc-500 text-zinc-900 text-xs font-bold py-2 flex items-center justify-center gap-2 uppercase tracking-widest transition-colors"
          >
            <LogIn size={16} /> Join_Session
          </button>
          <div className="flex items-center py-2">
            <div className="flex-grow border-t border-zinc-800"></div>
            <span className="px-3 text-[10px] text-zinc-600">OR</span>
            <div className="flex-grow border-t border-zinc-800"></div>
          </div>
          <button 
            disabled={!username}
            onClick={() => getMeetingAndToken()}
            className="w-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 disabled:text-zinc-700 text-zinc-100 text-xs font-bold py-2 flex items-center justify-center gap-2 uppercase tracking-widest transition-colors"
          >
            <Plus size={16} /> Create_New
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatPanel({ messages, onSendMessage, participants }: any) {
  const [input, setInput] = useState("");
  const [selectedReceiver, setSelectedReceiver] = useState("EVERYONE");
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current?.scrollTo(0, chatRef.current.scrollHeight);
  }, [messages]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input, selectedReceiver === "EVERYONE" ? null : selectedReceiver);
      setInput("");
    }
  };

  return (
    <div className="w-80 bg-zinc-900 border-l border-zinc-800 flex flex-col font-mono h-full">
      <div className="p-3 border-b border-zinc-800 bg-zinc-950 flex flex-col gap-2">
        <span className="text-[10px] font-bold text-zinc-100 uppercase tracking-tighter">System_Logs.chat</span>
        <select 
          value={selectedReceiver}
          onChange={(e) => setSelectedReceiver(e.target.value)}
          className="bg-black text-[9px] text-emerald-500 border border-emerald-900/30 outline-none px-1 py-1 uppercase w-full"
        >
          <option value="EVERYONE">To: Everyone</option>
          {participants.map((p: any) => !p.local && (
            <option key={p.id} value={p.id}>Private: {p.displayName}</option>
          ))}
        </select>
      </div>
      <div ref={chatRef} className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg: any, i: number) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className={`text-[9px] uppercase font-bold ${msg.senderId === "LOCAL_USER" ? 'text-zinc-500' : 'text-emerald-600'}`}>
                {msg.senderName}
              </span>
              {msg.topic !== "CHAT" && <span className="text-[8px] bg-red-900/20 text-red-500 px-1 border border-red-900/50 uppercase">Private</span>}
            </div>
            <p className="text-[11px] text-zinc-300 bg-zinc-950 p-2 border-l border-zinc-700">{msg.message}</p>
          </div>
        ))}
      </div>
      <div className="p-3 bg-zinc-950 border-t border-zinc-800 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type..."
          className="flex-grow bg-black border border-zinc-800 text-[10px] px-2 py-1.5 outline-none text-zinc-200"
        />
        <button onClick={handleSend} className="text-zinc-500 hover:text-white"><Send size={16} /></button>
      </div>
    </div>
  );
}

function ParticipantView({ participantId }: { participantId: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenShareRef = useRef<HTMLVideoElement>(null);
  const micRef = useRef<HTMLAudioElement>(null);
  const { webcamStream, micStream, screenShareStream, webcamOn, micOn, screenShareOn, isLocal, displayName } = useParticipant(participantId);

  useEffect(() => {
    if (micRef.current && micOn && micStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(micStream.track);
      micRef.current.srcObject = mediaStream;
      micRef.current.play().catch(console.error);
    } else if (micRef.current) micRef.current.srcObject = null;
  }, [micStream, micOn]);

  useEffect(() => {
    if (videoRef.current && webcamOn && webcamStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(webcamStream.track);
      videoRef.current.srcObject = mediaStream;
      videoRef.current.play().catch(console.error);
    } else if (videoRef.current) videoRef.current.srcObject = null;
  }, [webcamStream, webcamOn]);

  useEffect(() => {
    if (screenShareRef.current && screenShareOn && screenShareStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(screenShareStream.track);
      screenShareRef.current.srcObject = mediaStream;
      screenShareRef.current.play().catch(console.error);
    } else if (screenShareRef.current) screenShareRef.current.srcObject = null;
  }, [screenShareStream, screenShareOn]);

  return (
    <div className="flex flex-col gap-2">
      {screenShareOn && (
        <div className="relative aspect-video bg-zinc-900 border border-emerald-900">
          <div className="absolute top-0 left-0 z-10 bg-emerald-600 px-2 py-1 text-[10px] text-white uppercase font-bold">Screen: {displayName}</div>
          <video ref={screenShareRef} autoPlay playsInline className="w-full h-full object-contain" />
        </div>
      )}
      <div className="relative aspect-video bg-zinc-900 border border-zinc-800 overflow-hidden">
        <div className="absolute top-0 left-0 z-10 bg-zinc-950/80 border-r border-b border-zinc-800 px-2 py-1 text-[10px] text-zinc-400 uppercase tracking-tighter">
          {displayName} {isLocal && "(YOU)"}
        </div>
        <audio ref={micRef} autoPlay muted={isLocal} />
        {webcamOn ? (
          <video ref={videoRef} autoPlay playsInline muted={isLocal} className={`w-full h-full object-cover ${isLocal ? 'scale-x-[-1]' : ''}`} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-700 uppercase italic">Camera_Disabled</div>
        )}
        <div className="absolute bottom-2 right-2 flex gap-1">{!micOn && <MicOff size={14} className="text-red-500" />}</div>
      </div>
    </div>
  );
}

function MeetingView({ onMeetingLeave, meetingId, username }: any) {
  const [joined, setJoined] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);

  const { join, participants, leave, toggleMic, toggleWebcam, toggleScreenShare, localMicOn, localWebcamOn, screenShareOn } = useMeeting({
    onMeetingJoined: () => setJoined("JOINED"),
    onMeetingLeft: onMeetingLeave,
  });

  const { publish } = usePubSub("CHAT", {
    onMessageReceived: (message) => setMessages((prev) => [...prev, message]),
  });

  const sendMsg = (text: string, receiverId?: string) => {
    publish(text, { persist: true, sendOnly: receiverId ? [receiverId] : [] });
  };

  return (
    <div className="h-screen bg-black flex flex-col font-mono overflow-hidden">
      <header className="p-4 flex justify-between items-end border-b border-zinc-900 bg-black z-20">
        <div>
          <h2 className="text-xs text-zinc-600 uppercase tracking-widest">Active_Session</h2>
          <span className="text-[10px] block text-zinc-500 uppercase">User: {username} | {meetingId}</span>
        </div>
        <div className="flex gap-2 text-[10px] uppercase">
          <button onClick={() => setChatOpen(!chatOpen)} className={`px-2 py-1 border border-zinc-800 transition-colors flex items-center gap-2 ${chatOpen ? 'bg-zinc-100 text-black' : 'text-zinc-400'}`}>
            <MessageSquare size={14} /> Chat [{messages.length}]
          </button>
          <div className="border border-zinc-800 px-2 py-1">Status: <span className="text-emerald-500">{joined || "Idle"}</span></div>
        </div>
      </header>

      <div className="flex-grow flex overflow-hidden">
        <div className="flex-grow relative overflow-y-auto p-4">
          {joined === "JOINED" ? (
            <div className="max-w-7xl mx-auto pb-24">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...participants.keys()].map((pId) => <ParticipantView participantId={pId} key={pId} />)}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <button onClick={() => { setJoined("JOINING"); join(); }} className="border border-zinc-800 px-12 py-4 text-xs font-bold text-zinc-100 hover:bg-white hover:text-black transition-all uppercase tracking-[0.3em]">Init_Connection</button>
            </div>
          )}
        </div>
        {chatOpen && <ChatPanel messages={messages} onSendMessage={sendMsg} participants={Array.from(participants.values())} />}
      </div>

      {joined === "JOINED" && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 p-1 bg-zinc-950 border border-zinc-800 z-50">
          <button onClick={() => toggleMic()} className={`p-3 ${localMicOn ? 'text-zinc-400 hover:bg-zinc-900' : 'text-red-500 bg-red-500/10'}`}>{localMicOn ? <Mic size={20} /> : <MicOff size={20} />}</button>
          <button onClick={() => toggleWebcam()} className={`p-3 ${localWebcamOn ? 'text-zinc-400 hover:bg-zinc-900' : 'text-red-500 bg-red-500/10'}`}>{localWebcamOn ? <Video size={20} /> : <VideoOff size={20} />}</button>
          <button onClick={() => toggleScreenShare()} className={`p-3 ${!screenShareOn ? 'text-zinc-400 hover:bg-zinc-900' : 'text-emerald-500 bg-emerald-500/10'}`}>{screenShareOn ? <MonitorOff size={20} /> : <Monitor size={20} />}</button>
          <div className="w-[1px] h-8 bg-zinc-800 mx-1" />
          <button onClick={() => leave()} className="p-3 text-zinc-100 hover:bg-red-600 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"><LogOut size={18} /> Exit</button>
        </div>
      )}
    </div>
  );
}

function App() {
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const getMeetingAndToken = async (id?: string) => {
    const mId = id == null ? await createMeeting({ token: authToken }) : id;
    setMeetingId(mId);
  };
  return authToken && meetingId ? (
    <MeetingProvider config={{ meetingId, micEnabled: true, webcamEnabled: true, name: username || "Guest" }} token={authToken}>
      <MeetingView meetingId={meetingId} username={username} onMeetingLeave={() => setMeetingId(null)} />
    </MeetingProvider>
  ) : (
    <JoinScreen getMeetingAndToken={getMeetingAndToken} setUsername={setUsername} username={username} />
  );
}

export default App;