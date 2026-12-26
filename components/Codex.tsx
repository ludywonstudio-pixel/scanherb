import React from 'react';
import { HistoryItem, UserProfile } from '../types';
import Library from './Library';

interface CodexProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onUpdateHistory: (newHistory: HistoryItem[]) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const Codex: React.FC<CodexProps> = (props) => {
  return (
    <Library
      history={props.history}
      onSelectItem={props.onSelectItem}
      onClearHistory={props.onClearHistory}
      onUpdateHistory={props.onUpdateHistory}
      userProfile={props.userProfile}
      onUpdateProfile={props.onUpdateProfile}
    />
  );
};

export default Codex;
