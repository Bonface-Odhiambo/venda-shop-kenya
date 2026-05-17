"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AdForm } from "./ad-form";

export function AddAdButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Create Advertisement
      </Button>
      <AdForm open={open} onOpenChange={setOpen} />
    </>
  );
}
