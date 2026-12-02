// The invite code for an empty lot, with Copy.
import { Sheet } from '../../components/Sheet';
import { CopyButton } from '../../components/CopyButton';

export function InviteSheet({ code, onClose }: { code: string; onClose: () => void }) {
  return (
    <Sheet title="Invite someone" onClose={onClose}>
      <p>Send this code to a friend or family member. They join with it after signing in.</p>
      <div className="invite-code-row">
        <span className="invite-code">{code}</span>
        <CopyButton text={code} label="Copy code" />
      </div>
      <p className="muted small">A circle can have up to 6 people.</p>
    </Sheet>
  );
}
