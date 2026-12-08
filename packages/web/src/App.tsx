import { type FormEvent, useEffect, useState } from "react";

import * as api from "./api/client";

export default function App() {
  const [token, setToken] = useState<string>();
  const [error, setError] = useState<string>();
  const [conversations, setConversations] = useState<api.Conversation[]>([]);
  const [active, setActive] = useState<api.Conversation>();
  const [messages, setMessages] = useState<api.Message[]>([]);
  const [sending, setSending] = useState(false);

  const run = (promise: Promise<unknown>) => promise.catch((e: Error) => setError(e.message));

  useEffect(() => {
    if (token) run(api.listConversations(token).then(setConversations));
  }, [token]);

  useEffect(() => {
    if (token && active) run(api.listMessages(token, active.id).then(setMessages));
  }, [token, active]);

  const onAuth = (event: FormEvent<HTMLFormElement>, mode: "login" | "register") => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const auth = mode === "login" ? api.login(email, password) : api.register(String(form.get("name")), email, password);
    setError(undefined);
    run(auth.then(({ access_token }) => setToken(access_token)));
  };

  const onCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const title = String(new FormData(formEl).get("title"));
    run(api.createConversation(token!, title).then((conversation) => {
      setConversations((list) => [conversation, ...list]);
      setActive(conversation);
      formEl.reset();
    }));
  };

  const onSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const content = String(new FormData(formEl).get("content"));
    setSending(true);
    run(api.sendMessage(token!, active!.id, content)
      .then(() => api.listMessages(token!, active!.id))
      .then((list) => {
        setMessages(list);
        formEl.reset();
      }))
      .finally(() => setSending(false));
  };

  if (!token) {
    return (
      <main>
        <h1>AI Chat</h1>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={(e) => onAuth(e, "login")}>
          <h2>Log in</h2>
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" required />
          <button>Log in</button>
        </form>
        <form onSubmit={(e) => onAuth(e, "register")}>
          <h2>Register</h2>
          <input name="name" placeholder="Name" required />
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" required />
          <button>Create account</button>
        </form>
      </main>
    );
  }

  return (
    <main style={{ display: "grid", gridTemplateColumns: "16rem 1fr", gap: "2rem" }}>
      <aside>
        <form onSubmit={onCreate}>
          <input name="title" placeholder="New conversation" required />
          <button>Create</button>
        </form>
        <ul>
          {conversations.map((conversation) => (
            <li key={conversation.id}>
              <button aria-current={conversation.id === active?.id} onClick={() => setActive(conversation)}>
                {conversation.title}
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <section>
        {error && <p role="alert">{error}</p>}
        {active ? (
          <>
            <h2>{active.title}</h2>
            {messages.map((message) => (
              <p key={message.id}>
                <strong>{message.role}:</strong> {message.content}
              </p>
            ))}
            <form onSubmit={onSend}>
              <input name="content" placeholder="Message" required disabled={sending} />
              <button disabled={sending}>{sending ? "Sending..." : "Send"}</button>
            </form>
          </>
        ) : (
          <p>Select or create a conversation.</p>
        )}
      </section>
    </main>
  );
}
