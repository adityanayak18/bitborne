'use client';
/** Privacy notice in plain words, for parents, teachers and schools. */
import Link from 'next/link';
import { Page, TopBar } from '@/components/AppShell';

const SUPPORT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel rounded-3xl p-5 lg:p-8">
      <h2 className="text-lg font-extrabold lg:text-xl">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-white/80 [&_strong]:text-white">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <Page>
      <TopBar />
      <header>
        <p className="outlined hidden text-sm font-bold uppercase tracking-[0.2em] text-[#f6e8c8] lg:block">For parents and schools</p>
        <h1 className="outlined text-3xl font-extrabold tracking-tight text-[#fffdf6] lg:mt-2 lg:text-6xl lg:tracking-tighter">Privacy<span className="hidden lg:inline" style={{ color: 'var(--accent)' }}>.</span></h1>
      </header>

      <Block title="The short version">
        <p>Bitborne is a game for learning to code. We keep as little about players as we can, we don’t show ads, and we never sell or share data for marketing.</p>
      </Block>

      <Block title="Playing without an account">
        <p>Progress (levels, streaks, finished tasks, coins, settings) is saved <strong>only on this device</strong>. Nothing is sent to us.</p>
      </Block>

      <Block title="With an account">
        <p>We store the <strong>email address</strong> (or the Google account’s name and email) and the player’s <strong>game progress</strong>, so it is not lost and works on any device. It is stored with Google Firebase.</p>
        <p>Players under 18 need a parent or guardian to agree before making an account. The app asks for this first.</p>
      </Block>

      <Block title="In a school class">
        <p>Students join with a class code and their <strong>first name only</strong>: no email, no password, no photo. The class account is anonymous.</p>
        <p>The teacher sees each student’s first name, level, XP, streak, tasks finished this week, minutes played, current track and when they last played. Nothing else, and only for their own class.</p>
        <p>The school or teacher is responsible for getting parents’ agreement before students join, as they would for any classroom tool. A teacher can remove a student, and a student can leave the class, at any time.</p>
      </Block>

      <Block title="Byte, the helper">
        <p>By default Byte runs entirely on the device. If the AI version is switched on, the messages a signed-in player sends Byte, plus a short summary of their progress, are sent to Anthropic’s Claude to write the reply. Conversations are not stored by Bitborne.</p>
      </Block>

      <Block title="Deleting data">
        <p>Signing out clears the device. To delete an account and its saved progress{SUPPORT ? <>, email <a className="underline underline-offset-2" href={`mailto:${SUPPORT}`}>{SUPPORT}</a></> : ', contact the school or the person who runs this copy of Bitborne'}.</p>
      </Block>

      <p className="text-center text-sm"><Link href="/profile/" className="underline underline-offset-4">Back to Profile</Link></p>
    </Page>
  );
}
