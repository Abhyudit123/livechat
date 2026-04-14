module {
  /// A chat message stored in-memory
  public type Message = {
    id : Nat;
    username : Text;
    text : Text;
    timestamp : Int;
  };

  /// An active user session
  public type UserSession = {
    username : Text;
    lastHeartbeat : Int;
  };

  /// Response type for getOnlineUsers
  public type OnlineUsersResponse = {
    users : [Text];
    count : Nat;
  };
};
