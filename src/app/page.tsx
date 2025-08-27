'use client';

import WelcomeScreen from '@/components/welcome-screen';

export default function Home() {
  return (
      <div className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
        <div className="max-w-3xl w-full">
            <WelcomeScreen />
        </div>
      </div>
  );
}
