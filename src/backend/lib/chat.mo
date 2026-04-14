import Types "../types/chat";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";

module {
  /// Timeout in nanoseconds: 30 seconds
  let HEARTBEAT_TIMEOUT_NS : Int = 30_000_000_000;
  /// Maximum number of messages to return
  let MAX_MESSAGES : Nat = 50;

  // ── Message helpers ──────────────────────────────────────────────────────

  /// Append a new message; enforces no hard cap (cleared on upgrade)
  public func addMessage(
    messages : List.List<Types.Message>,
    nextId : Nat,
    username : Text,
    text : Text,
  ) : Nat {
    let msg : Types.Message = {
      id = nextId;
      username;
      text;
      timestamp = Time.now();
    };
    messages.add(msg);
    nextId + 1;
  };

  /// Return up to the 50 most-recent messages
  public func getRecentMessages(messages : List.List<Types.Message>) : [Types.Message] {
    let total = messages.size();
    if (total <= MAX_MESSAGES) {
      messages.toArray();
    } else {
      let start : Int = (total - MAX_MESSAGES : Nat).toInt();
      messages.sliceToArray(start, total.toInt());
    };
  };

  // ── Session helpers ───────────────────────────────────────────────────────

  /// Register or refresh a user session; returns false if username is taken by someone else
  public func joinUser(
    sessions : Map.Map<Text, Types.UserSession>,
    username : Text,
  ) : Bool {
    let now = Time.now();
    switch (sessions.get(username)) {
      case (?existing) {
        // Username already active — refresh heartbeat (same user re-joining)
        sessions.add(username, { existing with lastHeartbeat = now });
        true;
      };
      case null {
        sessions.add(username, { username; lastHeartbeat = now });
        true;
      };
    };
  };

  /// Record a heartbeat for an existing session; returns false if user not found
  public func heartbeat(
    sessions : Map.Map<Text, Types.UserSession>,
    username : Text,
  ) : Bool {
    switch (sessions.get(username)) {
      case null false;
      case (?s) {
        sessions.add(username, { s with lastHeartbeat = Time.now() });
        true;
      };
    };
  };

  /// Explicitly remove a user session
  public func leaveUser(
    sessions : Map.Map<Text, Types.UserSession>,
    username : Text,
  ) {
    sessions.remove(username);
  };

  /// Evict sessions that have not sent a heartbeat within the timeout window
  public func evictStale(sessions : Map.Map<Text, Types.UserSession>) {
    let now = Time.now();
    let stale = sessions.entries()
      |> List.fromIter<(Text, Types.UserSession)>(_);
    stale.forEach(func((name, s)) {
      if (now - s.lastHeartbeat > HEARTBEAT_TIMEOUT_NS) {
        sessions.remove(name);
      };
    });
  };

  /// Return usernames of currently-online users (after evicting stale ones)
  public func getOnlineUsers(
    sessions : Map.Map<Text, Types.UserSession>
  ) : Types.OnlineUsersResponse {
    evictStale(sessions);
    let users = sessions.keys() |> List.fromIter(_) |> _.toArray();
    { users; count = users.size() };
  };
};
