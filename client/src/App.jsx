import React, { useEffect, useState, useRef } from "react";
import { listMessages, postMessage, registerUser } from "./api";

export default function App() {
  const [displayName, setDisplayName] = useState(
    localStorage.getItem("displayName") || ""
  );
  const [nameInput, setNameInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await listMessages();
        setMessages(data);
      } catch (e) {
        console.error(e);
        alert("Cannot load messages. Check server/MongoDB.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleRegister = async () => {
    const name = nameInput.trim();
    if (!name) return;
    try {
      await registerUser(name);
      localStorage.setItem("displayName", name);
      setDisplayName(name);
    } catch (e) {
      console.error(e);
      alert("Failed to set name.");
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !displayName) return;
    try {
      const msg = await postMessage(displayName, body);
      setMessages((prev) => [...prev, msg]);
      setText("");
    } catch (e) {
      console.error(e);
      alert("Failed to send message.");
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Advanced Messenger</h1>
        <p className="subtitle">Web demo (Replit + MongoDB Atlas)</p>
      </header>

      {!displayName ? (
        <div className="card">
          <h2>Choose your display name</h2>
          <div className="row">
            <input
              placeholder="e.g., David"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={40}
            />
            <button onClick={handleRegister}>Continue</button>
          </div>
          <p className="hint">No login. Your name is saved in this browser only.</p>
        </div>
      ) : (
        <div className="card">
          <div className="row">
            <span className="you">You: {displayName}</span>
            <button
              className="link"
              onClick={() => {
                localStorage.removeItem("displayName");
                setDisplayName("");
              }}
            >
              Change name
            </button>
          </div>

          <div className="messages" ref={listRef}>
            {loading ? (
              <p>Loading messages…</p>
            ) : messages.length === 0 ? (
              <p>No messages yet. Say hi! 👋</p>
            ) : (
              messages.map((m) => (
                <div key={m._id} className="msg">
                  <div className="meta">
                    <strong>{m.author}</strong>
                    <span>
                      {new Date(m.createdAt).toLocaleString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        year: "numeric",
                        month: "short",
                        day: "2-digit"
                      })}
                    </span>
                  </div>
                  <div className="text">{m.text}</div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={sendMessage} className="row send">
            <input
              placeholder="Type your message…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={4000}
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}

      <footer>
        <span>Data stored in your MongoDB Atlas cluster.</span>
      </footer>
    </div>
  );
}
