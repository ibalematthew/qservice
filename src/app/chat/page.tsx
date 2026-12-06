import { Suspense } from "react";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";
import "./chat.css";

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="chat-shell" />}>
      <ChatWorkspace />
    </Suspense>
  );
}
