import { useState } from "react";
import { formatCurrency } from "../utils/booking";

function ChatBot({ event }) {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "안녕하세요. 기능 시연용 안내입니다. 예시 공연의 가격, 장소, 시간, 잔여 티켓을 물어보세요." },
  ]);

  const [input, setInput] = useState("");

  const getBotReply = (question) => {
    const q = question.toLowerCase();

    if (q.includes("price") || q.includes("가격")) {
      return `티켓 가격은 ${formatCurrency(event.ticketPrice)}입니다.`;
    }

    if (q.includes("venue") || q.includes("location") || q.includes("장소")) {
      return `예시 공연 장소는 ${event.venue}입니다.`;
    }

    if (q.includes("time") || q.includes("date") || q.includes("시간") || q.includes("일시")) {
      return `예시 공연 일시는 ${event.dateTime}입니다.`;
    }

    if (q.includes("ticket") || q.includes("티켓")) {
      return `현재 시연 데이터상 ${event.availableTickets}장의 티켓이 남아 있습니다.`;
    }

    if (q.includes("department") || q.includes("주최")) {
      return `예시 공연의 주최는 ${event.departmentName}입니다.`;
    }

    return "가격, 장소, 일시, 주최, 티켓에 관해 질문해 주세요.";
  };

  const handleSend = () => {
    if (input.trim() === "") return;

    const userMessage = { sender: "user", text: input };
    const botMessage = { sender: "bot", text: getBotReply(input) };

    setMessages([...messages, userMessage, botMessage]);
    setInput("");
  };

  return (
    <div className="chatbot page-surface">
      <h2>공연 안내 도우미</h2>

      <div className="chat-window">
        {messages.map((msg, index) => (
          <p key={index} className={msg.sender === "user" ? "user-msg" : "bot-msg"}>
            {msg.text}
          </p>
        ))}
      </div>

      <div className="chat-input">
        <input
          type="text"
          placeholder="예: 티켓 가격이 얼마야?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button onClick={handleSend}>보내기</button>
      </div>
    </div>
  );
}

export default ChatBot;
