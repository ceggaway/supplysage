'use client';

import WelcomeScreen from '@/components/welcome-screen';
import { useContext } from 'react';
import { AppContext } from '@/context/app-context';
import { Loader2 } from 'lucide-react';
import { redirect } from 'next/navigation';

export default function Home() {
  const context = useContext(AppContext);

  if (!context) {
    return (
      <div className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
         <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
      </div>
    )
  }

  const { projects } = context;

  // If there are projects, redirect to the first one.
  if (projects.length > 0) {
    redirect(`/project/${projects[0].id}`);
  }

  // If there are no projects, show the welcome screen to prompt creation.
  return (
      <div className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
        <div className="max-w-3xl w-full">
            <WelcomeScreen />
        </div>
      </div>
  );
}
