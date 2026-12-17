import { AlertCircleIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";

type DataErrorFallbackProps = {
  error: Error;
  title: string;
  onRetry: () => void;
};

export function DataErrorFallback({ error, title, onRetry }: DataErrorFallbackProps) {
  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{error.message}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          {m.products_retry()}
        </Button>
      </AlertDescription>
    </Alert>
  );
}
