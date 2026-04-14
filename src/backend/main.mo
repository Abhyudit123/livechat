import Types "types/chat";
import ChatMixin "mixins/chat-api";
import List "mo:core/List";
import Map "mo:core/Map";

actor {
  let messages = List.empty<Types.Message>();
  let sessions = Map.empty<Text, Types.UserSession>();

  include ChatMixin(messages, sessions);
};
