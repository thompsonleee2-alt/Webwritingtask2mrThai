import { useEffect, useState } from 'react';
import { type ActiveSpeechState, subscribeSpeakingState } from '../utils/audio';

export function useActiveSpeech(): ActiveSpeechState {
  const [state, setState] = useState<ActiveSpeechState>({ key: null, accent: null });

  useEffect(() => {
    return subscribeSpeakingState(setState);
  }, []);

  return state;
}
