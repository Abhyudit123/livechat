import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useChat } from "../hooks/useChat";

const SESSION_KEY = "chat_username";
const USERNAME_RE = /^[a-zA-Z0-9]{2,20}$/;

export default function JoinPage() {
  const navigate = useNavigate();
  const { join, isJoining, joinError } = useChat();
  const [username, setUsername] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Redirect if already in session
  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) void navigate({ to: "/chat" });
  }, [navigate]);

  function validate(value: string): string | null {
    if (value.length < 2) return "Username must be at least 2 characters.";
    if (value.length > 20) return "Username must be 20 characters or fewer.";
    if (!USERNAME_RE.test(value))
      return "Only letters and numbers are allowed.";
    return null;
  }

  function handleBlur() {
    if (username) setValidationError(validate(username));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate(username);
    if (err) {
      setValidationError(err);
      inputRef.current?.focus();
      return;
    }
    setValidationError(null);
    const ok = await join(username.trim());
    if (ok) void navigate({ to: "/chat" });
  }

  const displayError = validationError ?? joinError;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <MessageSquare className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
            ChatFlow
          </h1>
          <p className="text-muted-foreground text-sm text-center">
            Real-time chat — join a room, talk instantly.
          </p>
        </div>

        {/* Form card */}
        <div className="bg-card border border-border rounded-2xl shadow-sm p-6">
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="username"
                  className="font-medium text-sm text-foreground"
                >
                  Choose a username
                </Label>
                <Input
                  id="username"
                  ref={inputRef}
                  data-ocid="join-username-input"
                  type="text"
                  placeholder="e.g. alex123"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  onBlur={handleBlur}
                  autoComplete="off"
                  autoFocus
                  maxLength={20}
                  aria-invalid={!!displayError}
                  aria-describedby={displayError ? "username-error" : undefined}
                  className={
                    displayError
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                  disabled={isJoining}
                />
                {displayError && (
                  <p
                    id="username-error"
                    role="alert"
                    className="text-xs text-destructive mt-1"
                  >
                    {displayError}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  2–20 alphanumeric characters.
                </p>
              </div>

              <Button
                type="submit"
                data-ocid="join-submit-btn"
                className="w-full font-semibold"
                disabled={isJoining || !username.trim()}
              >
                {isJoining ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                    Joining…
                  </span>
                ) : (
                  "Join chat"
                )}
              </Button>
            </div>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            Built with caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
