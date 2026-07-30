"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusIndicator } from "./StatusIndicator";
import { Globe, ArrowRight, Copy, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface DomainWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: (domain: string) => void;
  onAdd: (domain: string) => Promise<any>;
  onVerify: (domainId: string) => Promise<any>;
}

type Step = 1 | 2 | 3;

export function DomainWizard({ open, onOpenChange, onComplete, onAdd, onVerify }: DomainWizardProps) {
  const [step, setStep] = useState<Step>(1);
  const [domainInput, setDomainInput] = useState("");
  const [domainRecord, setDomainRecord] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<"idle" | "checking" | "verified" | "failed">("idle");
  const [copied, setCopied] = useState(false);

  const reset = () => {
    setStep(1);
    setDomainInput("");
    setDomainRecord(null);
    setIsLoading(false);
    setVerifyStatus("idle");
    setCopied(false);
  };

  const handleClose = (val: boolean) => {
    if (!val) reset();
    onOpenChange(val);
  };

  const handleAddDomain = async () => {
    if (!domainInput.trim()) return;
    setIsLoading(true);
    try {
      const result = await onAdd(domainInput.trim().toLowerCase());
      setDomainRecord(result);
      setStep(2);
    } catch (e) {
      // Stay on step 1
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!domainRecord?.id) return;
    setVerifyStatus("checking");
    try {
      await onVerify(domainRecord.id);
      setVerifyStatus("verified");
      setTimeout(() => {
        setStep(3);
      }, 800);
    } catch (e) {
      setVerifyStatus("failed");
    }
  };

  const handleFinish = () => {
    onComplete(domainInput);
    handleClose(false);
  };

  const copyTarget = () => {
    navigator.clipboard.writeText("gateway.theorbit.in");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="right" className="w-full sm:max-w-lg bg-background border-border/50 flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            Add Custom Domain
          </SheetTitle>
          <SheetDescription>
            {step === 1 && "Enter the domain you want to connect to this workload."}
            {step === 2 && "Configure your DNS records and verify ownership."}
            {step === 3 && "Your domain is connected and routing traffic."}
          </SheetDescription>
        </SheetHeader>

        {/* Step indicators */}
        <div className="flex items-center gap-2 px-4 py-3">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={cn(
                "flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-all",
                step >= s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground"
              )}>
                {step > s ? <CheckCircle2 className="w-3.5 h-3.5" /> : s}
              </div>
              <span className={cn(
                "text-xs font-medium hidden sm:inline",
                step >= s ? "text-foreground" : "text-muted-foreground"
              )}>
                {s === 1 && "Domain"}
                {s === 2 && "DNS"}
                {s === 3 && "Connected"}
              </span>
              {s < 3 && <div className={cn("flex-1 h-px", step > s ? "bg-primary/40" : "bg-border/40")} />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="flex-1 px-4 py-4 overflow-y-auto">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Domain Name</label>
                <Input
                  placeholder="app.example.com"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  className="bg-card/40 border-border/40 font-mono"
                  onKeyDown={(e) => e.key === "Enter" && handleAddDomain()}
                />
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Enter the full domain including subdomain. Example: <code className="text-foreground">app.mysite.com</code>
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Configure DNS Records</h4>
                <p className="text-xs text-muted-foreground mb-3">
                  Add the following record to your DNS provider. This tells the internet to route traffic for <code className="text-foreground">{domainInput}</code> to Orbit Cloud.
                </p>
              </div>

              <div className="bg-card/60 border border-border/30 rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-[80px_1fr] gap-y-2 text-sm">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground self-center">Type</span>
                  <span className="font-mono font-medium">CNAME</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground self-center">Host</span>
                  <span className="font-mono font-medium">@</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground self-center">Target</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium break-all">gateway.theorbit.in</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={copyTarget}>
                      {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="border border-border/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium">Verification</h4>
                  <StatusIndicator
                    status={
                      verifyStatus === "verified" ? "healthy"
                        : verifyStatus === "failed" ? "down"
                        : verifyStatus === "checking" ? "pending"
                        : "unknown"
                    }
                    label={
                      verifyStatus === "verified" ? "Verified"
                        : verifyStatus === "failed" ? "Failed"
                        : verifyStatus === "checking" ? "Checking..."
                        : "Not checked"
                    }
                    size="sm"
                  />
                </div>
                <Button
                  variant="outline"
                  className="w-full border-border/40 bg-card/30"
                  onClick={handleVerify}
                  disabled={verifyStatus === "checking"}
                >
                  {verifyStatus === "checking" ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Check DNS Records
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="text-center py-6">
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">Domain Connected</h3>
                <p className="text-sm text-muted-foreground">
                  <code className="text-foreground">{domainInput}</code> is now routing traffic through Orbit Cloud.
                </p>
              </div>

              <div className="bg-card/40 border border-border/30 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">DNS</span>
                  <StatusIndicator status="healthy" label="Verified" size="sm" />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">SSL Certificate</span>
                  <StatusIndicator status="healthy" label="Active" size="sm" />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Routing</span>
                  <StatusIndicator status="healthy" label="Connected" size="sm" />
                </div>
              </div>
            </div>
          )}
        </div>

        <SheetFooter className="border-t border-border/30">
          {step === 1 && (
            <Button
              className="w-full"
              onClick={handleAddDomain}
              disabled={!domainInput.trim() || isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          {step === 3 && (
            <Button className="w-full" onClick={handleFinish}>
              Done
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
