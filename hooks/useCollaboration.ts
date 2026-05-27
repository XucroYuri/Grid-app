
import { useEffect, useState, useRef, useCallback } from 'react';
import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { Collaborator, FullProjectState, User } from '../types';

export function useCollaboration(
    projectId: string | null, 
    user: User | null, 
    onRemoteStateChange: (state: Partial<FullProjectState>) => void
) {
  const [provider, setProvider] = useState<WebrtcProvider | null>(null);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isLive, setIsLive] = useState(false);
  const docRef = useRef<Y.Doc>(new Y.Doc());

  const joinRoom = useCallback((id: string) => {
    if (!user) return;
    if (provider) provider.destroy();
    
    // Create new doc and provider
    const doc = new Y.Doc();
    const newProvider = new WebrtcProvider(`gcdir-room-${id}`, doc, {
      signaling: ['wss://signaling.yjs.dev']
    });

    // Awareness for presence using STABLE Identity
    newProvider.awareness.setLocalState({
      user: {
        id: user.id,
        name: user.name,
        color: user.color
      }
    });

    newProvider.awareness.on('change', () => {
      const states = Array.from(newProvider.awareness.getStates().values());
      const users = states
        .filter((s: any) => s.user && s.user.id) // Guard: Filter states with valid user data
        .map((s: any) => ({
          id: s.user.id,
          name: s.user.name,
          color: s.user.color,
          lastActive: Date.now()
        }))
        .filter(u => user && u.id !== user.id); // Guard: Ensure local user exists before compare
      setCollaborators(users);
    });

    // State Sync Map
    const stateMap = doc.getMap('project-state');
    stateMap.observe((event) => {
      if (event.transaction.local) return;
      const remoteState: any = {};
      event.changes.keys.forEach((change, key) => {
        remoteState[key] = stateMap.get(key);
      });
      onRemoteStateChange(remoteState);
    });

    docRef.current = doc;
    setProvider(newProvider);
    setIsLive(true);
  }, [user, onRemoteStateChange, provider]);

  const leaveRoom = useCallback(() => {
    if (provider) {
      provider.destroy();
      setProvider(null);
      setIsLive(false);
      setCollaborators([]);
    }
  }, [provider]);

  const broadcastChange = useCallback((key: string, value: any) => {
    if (!isLive) return;
    const stateMap = docRef.current.getMap('project-state');
    stateMap.set(key, value);
  }, [isLive]);

  useEffect(() => {
    // Update presence if user details change while connected
    if (provider && isLive && user) {
        provider.awareness.setLocalState({
            user: {
                id: user.id,
                name: user.name,
                color: user.color
            }
        });
    }
  }, [user, provider, isLive]);

  useEffect(() => {
    return () => provider?.destroy();
  }, [provider]);

  return { isLive, collaborators, joinRoom, leaveRoom, broadcastChange, localId: user?.id };
}
