import { Package } from 'lucide-react';
import { SidebarTrigger } from '../ui/sidebar';

export default function Header() {
  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-8">
        <div className="md:hidden">
            <SidebarTrigger />
        </div>
        <div className="flex items-center gap-2">
          <Package className="h-7 w-7 text-primary" />
          <h1 className="text-xl font-bold text-foreground font-headline tracking-tight">
            SupplyChainSage
          </h1>
        </div>
      </div>
    </header>
  );
}
