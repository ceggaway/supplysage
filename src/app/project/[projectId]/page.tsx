'use client';

import React, { useState, useTransition, useEffect, useContext } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Download, Loader2, Star } from 'lucide-react';
import { useParams } from 'next/navigation';

import SupplierSearchForm, { type SearchPayload } from '@/components/supplier-search-form';
import SupplierComparisonTable from '@/components/supplier-comparison-table';
import SupplierProfileModal from '@/components/modals/supplier-profile-modal';
import DeliveryCostModal from '@/components/modals/delivery-cost-modal';
import DraftEmailModal from '@/components/modals/draft-email-modal';
import { mockSearchSuppliers } from '@/lib/mock-data';
import type { Supplier } from '@/lib/types';
import { AppContext } from '@/context/app-context';
import WelcomeScreen from '@/components/welcome-screen';
import { starOptions } from '@/components/layout/project-history';

type ModalState = {
  type: 'profile' | 'cost' | 'email' | 'new-project' | null;
  supplier: Supplier | null;
  productDescription: string;
};

export default function ProjectPage() {
  const [isSearching, startSearchTransition] = useTransition();
  const { toast } = useToast();
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [productDescription, setProductDescription] = useState('');
  const [modalState, setModalState] = useState<ModalState>({ type: null, supplier: null, productDescription: '' });
  
  const context = useContext(AppContext);
  const projects = context?.projects || [];
  const currentProject = projects.find(p => p.id === projectId);

  useEffect(() => {
    // Reset suppliers when the active project changes
    setSuppliers([]);
    setProductDescription('');
  }, [projectId]);


  const onSearch = async (payload: SearchPayload) => {
    setProductDescription(payload.goal);
    setSuppliers([]);
    startSearchTransition(async () => {
      const result = await mockSearchSuppliers(payload);
      
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error searching for suppliers',
          description: result.error,
        });
      } else {
        setSuppliers(result.data || []);
        if(!result.data || result.data.length === 0) {
          toast({
            title: 'No suppliers found',
            description: 'Try refining your search criteria.',
          });
        }
      }
    });
  };
  
  const exportSuppliers = () => {
    if (!currentProject || suppliers.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No suppliers to export',
      });
      return;
    }
    const reportDate = new Date().toISOString().split('T')[0];
    let reportContent = `--- SupplyChainSage Supplier Report ---\nDate: ${reportDate}\nProject: ${currentProject.name}\nProduct Description: ${productDescription}\n\n`;

    suppliers.forEach((supplier, index) => {
      reportContent += `--- Supplier ${index + 1} ---\n`;
      reportContent += `Company: ${supplier.company || 'N/A'}\n`;
      reportContent += `Contact Name: ${supplier.contactName || 'N/A'}\n`;
      reportContent += `Email: ${supplier.email || 'N/A'}\n`;
      reportContent += `Website: ${supplier.website || 'N/A'}\n`;
      reportContent += `Offering: ${supplier.offer || 'N/A'}\n`;
      reportContent += `Price: ${supplier.price || 'N/A'}\n`;
      reportContent += `Delivery: ${supplier.delivery || 'N/A'}\n`;
      reportContent += `Advantage: ${supplier.advantage || 'N/A'}\n\n`;
    });

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `SupplyChainSage-Report-${reportDate}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: 'Report Exported',
      description: 'Your supplier report has been downloaded.',
    });
  };
  
  const openModal = (type: ModalState['type'], supplier: Supplier | null = null) => {
    setModalState({ type, supplier, productDescription });
  };

  const closeModal = () => {
    setModalState({ type: null, supplier: null, productDescription: '' });
  };
  
  const getStarDisplay = () => {
    if (!currentProject || !currentProject.starColor) return null;
    
    const starInfo = Object.values(starOptions).find(opt => opt.color === currentProject.starColor);
    if (!starInfo) {
      // Fallback for a color that might not be in the options
      return <Star className="h-6 w-6" style={{ color: currentProject.starColor, fill: currentProject.starColor }} />;
    }
    
    const Icon = starInfo.icon;
    return <Icon className="h-6 w-6" style={{ color: starInfo.color }} />;
  };

  if (!context || (context.projects.length > 0 && !currentProject)) {
    return (
      <div className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
         <div className="max-w-3xl w-full text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    )
  }

  if (!projectId || !currentProject) {
     return (
        <div className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
            <div className="max-w-3xl w-full">
                <WelcomeScreen />
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 h-full">
      <main className="flex-1 p-4 md:p-6 lg:p-8 flex">
        <div className="w-full flex-1">
            <div className="flex items-center gap-4 mb-6">
                {getStarDisplay()}
                <h1 className="text-2xl font-bold tracking-tight text-foreground">{currentProject.name}</h1>
            </div>
            <div className="grid gap-8">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline">Find Your Next Supplier</CardTitle>
                  <CardDescription>
                    Describe your overall goal and list the products you need to source.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SupplierSearchForm onSearch={onSearch} isSearching={isSearching} />
                </CardContent>
              </Card>
              
              {isSearching && (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="ml-4 text-muted-foreground">Searching for suppliers...</p>
                </div>
              )}

              {!isSearching && suppliers.length === 0 && projectId && (
                 <div className="text-center py-10 border-2 border-dashed rounded-lg mt-8">
                    <p className="text-muted-foreground">Start by filling out the form above to find suppliers for this project.</p>
                  </div>
              )}

              {suppliers.length > 0 && (
                <Card className="shadow-lg">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl font-headline">Potential Suppliers</CardTitle>
                      <CardDescription>
                        Here are the suppliers we found based on your criteria.
                      </CardDescription>
                    </div>
                    <Button onClick={exportSuppliers} variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Export Report
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <SupplierComparisonTable suppliers={suppliers} onAction={(type, supplier) => openModal(type, supplier)} />
                  </CardContent>
                </Card>
              )}
            </div>
        </div>
      </main>
      
      {modalState.type === 'profile' && modalState.supplier && (
        <SupplierProfileModal 
          isOpen={true} 
          onClose={closeModal}
          supplier={modalState.supplier}
        />
      )}
      
      {modalState.type === 'cost' && (
        <DeliveryCostModal
          isOpen={true}
          onClose={closeModal}
          productDescription={modalState.productDescription}
        />
      )}

      {modalState.type === 'email' && modalState.supplier && (
        <DraftEmailModal
          isOpen={true}
          onClose={closeModal}
          supplier={modalState.supplier}
          productDescription={modalState.productDescription}
        />
      )}

    </div>
  );
}
