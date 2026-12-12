"use client";

import { Button } from "@/components/ui/button";

// Rendered when the i18n provider itself may have failed, so the copy is fixed and bilingual.
export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-semibold tracking-tight">Qualcosa non ha funzionato</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Non siamo riusciti a caricare i dati. Controlla la connessione e riprova. / Something went wrong,
        please try again.
      </p>
      <Button onClick={reset}>Riprova</Button>
    </div>
  );
}
