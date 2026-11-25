# School classes: setup

Teachers make a class on `/teacher/` and get a 6-letter code. Students type the code and their
first name in **Profile → School class**. Students get an anonymous Firebase account: no
email and no password. The teacher sees a summary for each student: level, streak, tasks and
minutes this week, current track, and when they last played.

You need to do two things in the Firebase console, once.

## 1. Turn on anonymous sign-in

Firebase console → **Authentication** → **Sign-in method** → **Add new provider** →
**Anonymous** → Enable → Save.

Until this is on, students see "Class accounts aren't switched on yet".

## 2. Publish the new Firestore rules

Firebase console → **Firestore Database** → **Rules**. Replace everything with the contents of
`firestore.rules` from this repo, then press **Publish**.

The rules:
- Only a Google account or a verified email can create a class (never a student account).
- Any signed-in player can check that a code exists, which they need to do to join.
- A student can write only their own summary, and only the class's teacher can read all of them.
- A teacher can remove a student or delete the class.

To check the rules before publishing, use the console's **Rules Playground**. Try a `get` on
`classes/ABC123/members/someone` while signed in as a different user: it should be denied.

## How to try it

1. Sign in on the Profile page with your own Google account, then open `/teacher/` and create a class.
2. In a private window, open the site, go to Profile → School class, and join with the code and a first name.
3. Finish a task in the private window. About 5 seconds later, press **Refresh** on the teacher page.

## Things to know

- **Class accounts can't sign back in.** They have no password. If a student signs out, or the
  browser's site data is cleared, that student account and its progress stay behind. The app
  warns before signing out. For a lab where students share computers, tell students not to sign out.
- **Web only for now**, like cloud sync. The Android and iOS builds show "Classes work on the website".
- **Consent:** players under 18 who make their own account must have a parent tick a consent box
  first. For class accounts, the school gets parents' agreement, as it would for any classroom
  tool. `/privacy/` explains in plain words what is kept.
