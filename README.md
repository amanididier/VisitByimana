# Visit Guardian

This is a brilliant concept for a school competition. Moving from a physical logbook to a digital e-gate system is a perfect example of solving a local problem with tech. It’s practical, impactful, and definitely has that "winning" potential.

1. The Strategy: PWA vs. Native App

Since you want the guards to use their phones without the hassle of the Play Store, the best approach is a Progressive Web App (PWA).

Offline First: PWAs can use "Service Workers" to cache the app and store data locally (using IndexedDB or LocalStorage) when there is no internet. Once the guard’s phone connects to Wi-Fi or data, the app automatically syncs the "Books" to your online database (Supabase is perfect for this).

Easy Installation: You don't need the Play Store. You just host the website (e.g., visit-byimana.vercel.app), and the guard opens it in Chrome, taps "Add to Home Screen," and it looks and acts like a real app.

2. The Architecture

Frontend: React + Tailwind CSS (for a professional, clean UI).

Database/Backend: Supabase (Real-time tracking and easy reporting).

Offline Storage: react-query or Dexie.js to handle the data when the gate signal is weak.

Download Hub: A simple landing page where school staff can "Download" (install) the app and view the dashboard.

3. The "Lovable" Prompt

Copy and paste this into Lovable (or a similar tool like v0 or Bolt) to generate the first version of Visit Byimana.

Prompt:

"Build a professional e-gate management system called 'Visit Byimana' designed for school security guards.

Core Functionality:

Check-In/Out Form: Fields for Visitor Name, ID Number, Phone Number, Purpose of Visit, and Person to Visit (Student/Staff).

Status Toggle: A clear 'Entered' or 'Left' status for each record.

Offline Mode: Implement local storage so data is saved even without internet, with a 'Sync' button that pushes data to a database when online.

Guard Dashboard: A simple, mobile-optimized list view of everyone currently inside the school.

Admin View: A protected tab to see a daily report of total visitors.

Design Specs:

Mobile-First Design: Large buttons and high-contrast inputs for easy use on phones in sunlight.

Brand Colors: Use a professional palette (Deep Blue and White) suitable for an educational institution like Ecole Des Sciences Byimana.

PWA Ready: Ensure it includes a manifest file so it can be 'Added to Home Screen'.

Tech Stack: React, Tailwind CSS, Lucide Icons for clear navigation."

4. Implementation Steps

Hosting: Use Vercel or Netlify. They are free and provide a URL immediately.

QR Code: Print a QR Code and stick it at the gate. When a new guard starts, they scan the QR, open the site, and "Install" it to their phone.

Parent Integration: Later, you can add a feature where parents enter their ID on a "Parent Portal" part of the site to see if their child has been "checked out" for the weekend.

Do you want to focus on the Sync logic first (how the data moves from offline to online) or should we refine the UI/UX for the guards so it's even easier than writing in a book?

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://campus-checkin-joy.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/420ac4fd-dc35-4951-be05-7ad5641b03c3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
