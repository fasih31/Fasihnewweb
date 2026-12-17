import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ResumeDownloadButton() {
  return (
    <Button size="lg" variant="default" className="gap-2 text-base" asChild>
      <a href="/resume">
        <FileText className="h-5 w-5" />
        View Résumé
      </a>
    </Button>
  );
}
