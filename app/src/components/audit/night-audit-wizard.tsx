import { useState, useEffect } from "react";
import { CheckCircle2, Circle, Loader2, AlertTriangle, Play, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, cn } from "@/lib/utils";

interface AuditStep {
    id: string;
    label: string;
    status: "pending" | "processing" | "completed" | "error";
    description: string;
}

interface AuditWizardProps {
    steps: AuditStep[];
    onComplete: () => void;
    summary: any;
}

export function NightAuditWizard({ steps: initialSteps, onComplete, summary }: AuditWizardProps) {
    const [steps, setSteps] = useState<AuditStep[]>(
        initialSteps.map(s => ({ ...s, status: "pending" }))
    );
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [completed, setCompleted] = useState(false);

    const runStep = async (index: number) => {
        if (index >= steps.length) {
            setIsRunning(false);
            setCompleted(true);
            onComplete();
            return;
        }

        setSteps(prev => prev.map((s, i) => i === index ? { ...s, status: "processing" } : s));

        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1500));

        setSteps(prev => prev.map((s, i) => i === index ? { ...s, status: "completed" } : s));
        setCurrentStepIndex(index + 1);
    };

    useEffect(() => {
        if (isRunning && currentStepIndex < steps.length && steps[currentStepIndex].status === "pending") {
            runStep(currentStepIndex);
        }
    }, [isRunning, currentStepIndex]);

    const handleStart = () => {
        setIsRunning(true);
    };

    const activeStep = steps[currentStepIndex] || steps[steps.length - 1];

    if (completed) {
        return (
            <div className="space-y-6 text-center py-8">
                <div className="flex justify-center">
                    <div className="h-24 w-24 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                </div>
                <div>
                    <h3 className="text-2xl font-bold">Night Audit Completed Successfully</h3>
                    <p className="text-muted-foreground mt-2">Business date has been rolled to {summary.date}</p>
                </div>
                <div className="grid gap-4 md:grid-cols-3 max-w-2xl mx-auto text-left">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm font-medium text-muted-foreground">Room Revenue Posted</div>
                            <div className="text-2xl font-bold mt-1 text-emerald-600">{formatCurrency(summary.roomRevenue)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm font-medium text-muted-foreground">Tax Posted</div>
                            <div className="text-2xl font-bold mt-1 text-emerald-600">{formatCurrency(summary.taxPosted)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-sm font-medium text-muted-foreground">Total Posted</div>
                            <div className="text-2xl font-bold mt-1 text-emerald-600">{formatCurrency(summary.totalPosted)}</div>
                        </CardContent>
                    </Card>
                </div>
                <div className="flex justify-center gap-4 pt-4">
                    <Button variant="outline">
                        <FileText className="mr-2 h-4 w-4" />
                        View Reports
                    </Button>
                    <Button onClick={() => window.location.reload()}>
                        Close Wizard
                    </Button>
                </div>
            </div>
        );
    }

    const progress = (currentStepIndex / steps.length) * 100;

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="text-center mb-8">
                <h3 className="text-xl font-semibold">
                    {isRunning ? activeStep.label : "Ready to Start Night Audit"}
                </h3>
                <p className="text-muted-foreground mt-1">
                    {isRunning ? activeStep.description : "This process will post room charges and roll the business date."}
                </p>
            </div>

            <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
            </div>

            <Card>
                <CardContent className="p-0">
                    <div className="divide-y">
                        {steps.map((step, index) => (
                            <div
                                key={step.id}
                                className={cn(
                                    "flex items-center p-4 transition-colors",
                                    step.status === "processing" ? "bg-muted/50" : ""
                                )}
                            >
                                <div className="mr-4">
                                    {step.status === "completed" ? (
                                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                                    ) : step.status === "processing" ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                                    ) : step.status === "error" ? (
                                        <AlertTriangle className="h-6 w-6 text-red-500" />
                                    ) : (
                                        <Circle className="h-6 w-6 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className={cn("font-medium", step.status === "pending" && "text-muted-foreground")}>
                                        {step.label}
                                    </div>
                                    <div className="text-xs text-muted-foreground">{step.description}</div>
                                </div>
                                {step.status === "processing" && (
                                    <span className="text-xs font-medium text-blue-600 animate-pulse">Running...</span>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {!isRunning && (
                <div className="flex justify-end gap-4">
                    <Button variant="outline">Run Prelim Reports</Button>
                    <Button onClick={handleStart} className="min-w-[150px]">
                        <Play className="mr-2 h-4 w-4" />
                        Start Audit
                    </Button>
                </div>
            )}
        </div>
    );
}
