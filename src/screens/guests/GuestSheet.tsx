// A guest's page in the guest book: who they are, how close you are, how to meet them.
import { Character } from '../../art/Character';
import { guestCharacterProps } from '../../art/look';
import { getItem } from '../../content/catalog';
import type { Guest } from '../../content/schema';
import { AFFINITY } from '../../game/config';
import { giftItem, nextStage, STAGE_LABEL, type BookEntry } from '../../game/guestbook';
import { Sheet } from '../../components/Sheet';
import { Hearts } from '../cafe/ServeFeedback';

export function GuestSheet({ entry, onClose }: { entry: BookEntry<Guest>; onClose: () => void }) {
  const { guest } = entry;
  if (entry.status === 'unmet') {
    return (
      <Sheet title={guest.rare ? 'A rare guest' : 'Someone new'} onClose={onClose}>
        <p className="guest-sheet-hint">{guest.hint}.</p>
        <p className="muted">
          {guest.rare
            ? 'Rare guests only visit the café that has their One of a kind item.'
            : 'Guests visit when your café has something they like.'}
        </p>
        <PoolNote entry={entry} />
      </Sheet>
    );
  }

  const next = nextStage(entry.affinity);
  const gift = entry.affinity >= AFFINITY.stages.closeFriend ? giftItem(guest) : undefined;
  return (
    <Sheet title={`${guest.name} the ${guest.animal.replace(/-/g, ' ')}`} onClose={onClose}>
      <div className="guest-sheet-top">
        <span className="guest-sheet-face">
          <Character {...guestCharacterProps(guest)} crop="head" size={88} />
        </span>
        <div className="grow stack-xs">
          <span className={`tag ${entry.status === 'can-play' ? 'tag-coral' : 'tag-mint'}`}>{STAGE_LABEL[entry.stage]}</span>
          <Hearts name={guest.name} affinity={entry.affinity} />
          <span className="muted small">
            {entry.visits === 1 ? 'Visited once' : `Visited ${entry.visits} times`}
            {guest.rare ? ' · Rare' : ''}
          </span>
        </div>
      </div>
      {entry.affinity >= AFFINITY.stages.friend ? (
        <p>{guest.bio}</p>
      ) : (
        <p className="muted">Reach {AFFINITY.stages.friend}% to learn more about {guest.name}.</p>
      )}
      <p className="small">
        <b>{guest.hint}.</b>
      </p>
      {gift && <p className="notice">{guest.name} gave you the {getItem(gift)?.name ?? 'outfit piece'}. Wear it in Me!</p>}
      {entry.status === 'can-play' ? (
        <p className="notice unlock-note">Best friends! You can play as {guest.name} in Me.</p>
      ) : (
        next && (
          <p className="muted">
            At {next.at}%: {next.what}.
          </p>
        )
      )}
      <PoolNote entry={entry} />
    </Sheet>
  );
}

function PoolNote({ entry }: { entry: BookEntry<Guest> }) {
  return entry.inPool ? (
    <p className="tag tag-mint pool-note">Can visit your café</p>
  ) : (
    <p className="tag pool-note pool-off">
      {entry.guest.rare ? 'Needs its One of a kind item in your café' : 'Put something they like in your café'}
    </p>
  );
}
