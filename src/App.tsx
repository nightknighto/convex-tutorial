import { useEffect, useState } from "react";
import { faker } from "@faker-js/faker";
import { Authenticated, AuthLoading, Unauthenticated, useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";

export default function App() {
  
  const user = useQuery(api.users.getUser)

  const messages = useQuery(api.chat.getMessages)

  const sendMessage = useMutation(api.chat.sendMessage)

  const [newMessageText, setNewMessageText] = useState("");

  useEffect(() => {
    // Make sure scrollTo works on button click in Chrome
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }, 0);
  }, [messages]);

  const { signIn, signOut } = useAuthActions()

  return (
    <main className="chat">
      <header>
        <h1>Convex Chat</h1>
        <AuthLoading>
          LOADING...
        </AuthLoading>
        <Unauthenticated>
          <button onClick={() => {
            signIn("github")
          }}>
            Sign In
          </button>
        </Unauthenticated>
        <Authenticated>
          <p>
            Connected as <strong>{user?.githubId}</strong>
          </p>
          <button onClick={() => signOut()}>
            Sign Out
          </button>
        </Authenticated>
      </header>
      {messages?.map((message) => (
        <article
          key={message._id}
          className={message.user === user?.githubId ? "message-mine" : ""}
        >
          <div>{message.user}</div>

          <p>{message.body}</p>
        </article>
      ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          // alert("Mutation not implemented yet");
          await sendMessage({ user: user?.githubId!, body: newMessageText })
          setNewMessageText("");
        }}
      >
        <input
          value={newMessageText}
          onChange={async (e) => {
            const text = e.target.value;
            setNewMessageText(text);
          }}
          placeholder="Write a message…"
          autoFocus
        />
        <button type="submit" disabled={!newMessageText}>
          Send
        </button>
      </form>
    </main>
  );
}