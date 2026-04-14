import { useActor } from "@caffeineai/core-infrastructure";
import { type backendInterface, createActor } from "../backend";

export function useBackend(): {
  backend: backendInterface | null;
  isReady: boolean;
} {
  const { actor, isFetching } = useActor(createActor);
  return {
    backend: actor as backendInterface | null,
    isReady: !!actor && !isFetching,
  };
}
