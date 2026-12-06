// The rule book's content. Every number comes from game/config.ts, so the
// page stays right when the game is tuned.
import type { ReactNode } from 'react';
import {
  AFFINITY,
  CAFE,
  COINS,
  LETTERS,
  SHOP,
  STARTER_ANIMALS,
  STREET_MILESTONES,
  UPGRADES,
  WORDS_PER_DAY,
} from '../../game/config';

export type GuideId =
  | 'basics'
  | 'today'
  | 'recipes'
  | 'cafe'
  | 'levels'
  | 'upgrades'
  | 'friends'
  | 'guests'
  | 'letters'
  | 'shop'
  | 'sets'
  | 'me'
  | 'street';

export interface GuideSection {
  id: GuideId;
  title: string;
  /** One line under the title, shown while the section is closed. */
  teaser: string;
  body: ReactNode;
}

const S = AFFINITY.stages;
const list = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);

export const GUIDE: GuideSection[] = [
  {
    id: 'basics',
    title: 'The big idea',
    teaser: 'Share words, then serve them in your café.',
    body: (
      <>
        <p>
          Everyone in your circle posts <b>{WORDS_PER_DAY} new English words a day</b>. Your words become <b>recipes</b> for
          everyone else.
        </p>
        <p>
          Each of you runs a little café. Animal guests visit and order the <b>other people’s words</b> by meaning. Serve the
          right word to earn coins, make friends, and decorate your café.
        </p>
      </>
    ),
  },
  {
    id: 'today',
    title: 'Posting words',
    teaser: `${WORDS_PER_DAY} words a day, +${COINS.wordPosted} coins each.`,
    body: (
      <ul>
        <li>
          Post up to <b>{WORDS_PER_DAY} words a day</b> on Today. Each one gives you <b>+{COINS.wordPosted} coins</b> and
          adds a brick to your circle’s street.
        </li>
        <li>Pick the meanings you want to keep, or write your own. You can add a Korean meaning and where you found it.</li>
        <li>
          <b>Streak:</b> post both words every day to keep your streak going. Every 7 days in a row gives a{' '}
          <b>+{COINS.streak7Bonus} coin</b> bonus.
        </li>
      </ul>
    ),
  },
  {
    id: 'recipes',
    title: 'Studying new recipes',
    teaser: 'Study a word today, and guests can order it tomorrow.',
    body: (
      <ul>
        <li>
          When someone posts a word, it shows up for you as a <b>new recipe</b>. Read the card and tap <b>Got it</b> to put
          it on your menu.
        </li>
        <li>
          Each one gives <b>+{COINS.recipeStudied} coins</b> (up to {COINS.recipeStudiedMaxPerDay} a day).
        </li>
        <li>
          Guests can order a word from <b>the day after</b> you study it. Study today, serve tomorrow!
        </li>
        <li>Your own words go straight onto your menu, but guests only order other people’s words.</li>
        <li>There’s no rush: unstudied recipes wait for you.</li>
      </ul>
    ),
  },
  {
    id: 'cafe',
    title: 'Your café',
    teaser: `${CAFE.minGuests} to ${CAFE.maxGuests} guests a day, each ordering a word.`,
    body: (
      <ul>
        <li>
          Each day {CAFE.minGuests} to {CAFE.maxGuests} guests visit. Up to {CAFE.maxNewWordGuests} bring words you
          haven’t been asked yet, and one brings back a word you missed before.
        </li>
        <li>
          Right answer: <b>+{COINS.rightAnswer} coin tip</b>. Serve everyone right for a <b>+{COINS.allGuestsServedBonus}</b>{' '}
          bonus.
        </li>
        <li>
          Wrong answer: no worries! You’ll see the recipe card again, and the word comes back after{' '}
          {CAFE.reviewAfterDays.join(', ')} days until you get it.
        </li>
        <li>No guests today? Study some new recipes, and they’ll come tomorrow.</li>
      </ul>
    ),
  },
  {
    id: 'levels',
    title: 'Word levels',
    teaser: 'Questions get harder as you learn a word.',
    body: (
      <>
        <p>Every word has a level from 1 to 5, just for you. A right answer moves it up, a wrong one moves it down.</p>
        <ol className="guide-levels">
          <li>
            <b>Word → meaning:</b> pick the right meaning.
          </li>
          <li>
            <b>Meaning → word:</b> pick the right word.
          </li>
          <li>
            <b>Fill the blank:</b> pick the word that fits the sentence.
          </li>
          <li>
            <b>Spell it:</b> tap the letters in order.
          </li>
          <li>
            <b>Type it:</b> type the word yourself.
          </li>
        </ol>
        <p>
          Get it right at level 5 and the word is <b>Mastered</b>. It still comes back about every {CAFE.masteredReviewDays}{' '}
          days so you don’t forget it.
        </p>
        <p>At levels 1 and 2 you can tap “Show an example sentence” for a free hint.</p>
      </>
    ),
  },
  {
    id: 'upgrades',
    title: 'Café upgrades',
    teaser: 'Hint jar, Try again and Extra seat.',
    body: (
      <>
        <p>Buy these once from “Café upgrades” under your café. They’re yours for good.</p>
        <ul>
          <li>
            <b>Hint jar ({UPGRADES.hintJar.price} coins):</b> shows the first letter of the answer, once a day.
          </li>
          <li>
            <b>Try again ({UPGRADES.tryAgain.price} coins):</b> one more go after a wrong answer, once a day.
          </li>
          <li>
            <b>Extra seat ({UPGRADES.extraSeat.price} coins):</b> one more review guest every day.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'friends',
    title: 'Making friends',
    teaser: 'Every visit fills a guest’s hearts a little.',
    body: (
      <>
        <p>Each guest has a friendship meter from 0 to 100%. It only goes up, never down.</p>
        <ul>
          <li>
            Serve them right: <b>+{AFFINITY.rightServe}%</b>. Serve them wrong: still <b>+{AFFINITY.wrongServe}%</b>.
          </li>
          <li>
            Your café has something they like: <b>+{AFFINITY.likesCafeItem}%</b> extra.
          </li>
          <li>
            You’re wearing something they like: <b>+{AFFINITY.likesOutfit}%</b> extra.
          </li>
          <li>Rare guests make friends at half speed.</li>
        </ul>
        <table className="guide-table">
          <tbody>
            <tr>
              <th>{S.friend}%</th>
              <td>Friend: you learn about them.</td>
            </tr>
            <tr>
              <th>{S.goodFriend}%</th>
              <td>Good friend: they start writing you letters.</td>
            </tr>
            <tr>
              <th>{S.closeFriend}%</th>
              <td>Close friend: they give you a piece of their outfit.</td>
            </tr>
            <tr>
              <th>{S.bestFriendTest}%</th>
              <td>Best friend test: on their next visit, type the word to pass.</td>
            </tr>
            <tr>
              <th>{S.bestFriend}%</th>
              <td>Best friend: you can play as them in Me!</td>
            </tr>
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: 'guests',
    title: 'Meeting new guests',
    teaser: 'Guests come for the things they like.',
    body: (
      <ul>
        <li>The Basic guests visit everyone from the start.</li>
        <li>
          Theme guests (Kenya, Toronto, Korean, Paris) only visit when your café has <b>something they like</b>. In the shop,
          “Brings: giraffe” tells you who an item invites.
        </li>
        <li>
          <b>Rare guests</b> (gold frame) only visit the person who owns their One of a kind item.
        </li>
        <li>In the guest book, a “?” guest shows a hint about what they like.</li>
      </ul>
    ),
  },
  {
    id: 'letters',
    title: 'Letters',
    teaser: `Guests write to you from ${LETTERS.fromAffinity}% friendship.`,
    body: (
      <ul>
        <li>
          At <b>{LETTERS.fromAffinity}%</b> a guest sends you a letter, then about once every {LETTERS.everyDays} days.
          Best friends send a special one.
        </li>
        <li>
          Letters use <b>words from your recipe book</b>, underlined. Tap one to see what it means.
        </li>
        <li>
          Find them in the <b>mailbox</b> (the envelope at the top of your café). A red dot on Café means a new letter.
        </li>
      </ul>
    ),
  },
  {
    id: 'shop',
    title: 'The shop and decorating',
    teaser: `${SHOP.itemsPerDay} new items every day at midnight.`,
    body: (
      <ul>
        <li>
          Every day at midnight you get <b>{SHOP.itemsPerDay} new items</b>. Everyone’s shop is a little different.
        </li>
        <li>
          Prices: Common {SHOP.prices.common.join('–')}, Rare {SHOP.prices.rare.join('–')}, One of a kind{' '}
          {SHOP.prices.unique.join('–')} coins.
        </li>
        <li>
          <b>One of a kind:</b> only one person in your circle can ever own it. First come, first served!
        </li>
        <li>
          New furniture goes straight into an empty spot in your café. Tap <b>Decorate</b> under your café to move things
          around.
        </li>
        <li>Clothes go to your wardrobe in Me.</li>
      </ul>
    ),
  },
  {
    id: 'sets',
    title: 'Theme sets',
    teaser: `Collect a whole theme for +${COINS.themeSetBonus} coins.`,
    body: (
      <ul>
        <li>Each theme (Kenya, Toronto, Korean, Paris) is a set of furniture and clothes.</li>
        <li>
          Own every item in a set, then claim <b>+{COINS.themeSetBonus} coins</b> in <b>Sets</b> at the top of the shop. Each
          set pays once.
        </li>
        <li>Gifts from guests count too.</li>
      </ul>
    ),
  },
  {
    id: 'me',
    title: 'Your barista',
    teaser: 'Dress up, change colors, play as your best friends.',
    body: (
      <ul>
        <li>You start as a {list(STARTER_ANIMALS)}.</li>
        <li>Clothes you own are free to swap any time.</li>
        <li>
          Changing your outfit color costs <b>{COINS.outfitColorChange} coins</b>.
        </li>
        <li>When a guest becomes your best friend, you can play as them, outfit and all.</li>
      </ul>
    ),
  },
  {
    id: 'street',
    title: 'Café street',
    teaser: 'Everyone’s cafés, side by side.',
    body: (
      <ul>
        <li>
          Every word <b>anyone</b> in your circle posts adds a brick. At{' '}
          {STREET_MILESTONES.map((m) => `${m.bricks}`).join(', ')} bricks your street gets a lamp, a bench, a fountain and a
          bridge. The street never shrinks.
        </li>
        <li>The rings show who posted today: green is 2 of 2, gold is 1 of 2.</li>
        <li>Tap someone who hasn’t finished to send a friendly nudge (once a day).</li>
        <li>Tap a café to look around inside.</li>
      </ul>
    ),
  },
];
