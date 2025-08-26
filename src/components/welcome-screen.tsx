import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Boxes, Lightbulb, SearchCheck } from "lucide-react";

export default function WelcomeScreen() {
    return (
        <Card className="shadow-none border-dashed">
            <CardHeader>
                <CardTitle className="text-center text-xl font-headline text-muted-foreground">
                    Start a New Search to Find Suppliers
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-3 gap-8 text-center">
                    <div className="flex flex-col items-center gap-2">
                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                           <Lightbulb className="h-8 w-8" />
                        </div>
                        <h3 className="font-semibold">1. Define Your Goal</h3>
                        <p className="text-sm text-muted-foreground">
                           Clearly state your overall objective for this sourcing project.
                        </p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                           <Boxes className="h-8 w-8" />
                        </div>
                        <h3 className="font-semibold">2. List Your Products</h3>
                        <p className="text-sm text-muted-foreground">
                            Add one or more products you need, specifying details like product codes and regions.
                        </p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                         <div className="bg-primary/10 text-primary p-3 rounded-full">
                           <SearchCheck className="h-8 w-8" />
                        </div>
                        <h3 className="font-semibold">3. Get AI-Powered Results</h3>
                        <p className="text-sm text-muted-foreground">
                            Our AI will analyze your needs and find the best potential suppliers for you.
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
