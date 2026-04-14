import Types "../types/chat";
import ChatLib "../lib/chat";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";

mixin (
  messages : List.List<Types.Message>,
  sessions : Map.Map<Text, Types.UserSession>,
) {
  /// Join the chat with a given username.
  /// Returns true on success.
  public shared func join(username : Text) : async Bool {
    if (username.size() == 0) return false;
    ChatLib.joinUser(sessions, username);
  };

  /// Send a heartbeat to stay online.
  /// Returns false if the user is not currently registered.
  public shared func ping(username : Text) : async Bool {
    if (username.size() == 0) return false;
    ChatLib.heartbeat(sessions, username);
  };

  /// Explicitly leave / log out.
  public shared func leave(username : Text) : async () {
    ChatLib.leaveUser(sessions, username);
  };

  /// Send a message to the chat.
  /// Returns false if the user is not currently online.
  public shared func sendMessage(username : Text, text : Text) : async Bool {
    if (username.size() == 0 or text.size() == 0) return false;
    // Ensure user is registered
    switch (sessions.get(username)) {
      case null return false;
      case (?_) {};
    };
    ignore ChatLib.addMessage(messages, messages.size(), username, text);
    true;
  };

  /// Fetch the 50 most recent messages.
  public query func getMessages() : async [Types.Message] {
    ChatLib.getRecentMessages(messages);
  };

  /// Get the list of currently-online users and their count.
  public shared func getOnlineUsers() : async Types.OnlineUsersResponse {
    ChatLib.getOnlineUsers(sessions);
  };
};
