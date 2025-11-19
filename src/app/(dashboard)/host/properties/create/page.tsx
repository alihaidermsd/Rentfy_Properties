// app/(dashboard)/host/properties/create/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProperty } from "@/actions/properties";
import { PropertyForm } from "@/app/components/properties/property-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreatePropertyPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    
    try {
      const result = await createProperty(formData);
      
      if (result.success) {
        router.push("/host/properties");
        router.refresh();
      } else {
        // Handle error (you might want to show a toast notification)
        console.error("Error creating property:", result.error);
      }
    } catch (error) {
      console.error("Error creating property:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/host/properties">
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Add New Property</h1>
          <p className="text-muted-foreground">
            Create a new listing for your property
          </p>
        </div>
      </div>

      <PropertyForm 
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitButtonText="Create Property"
      />
    </div>
  );
}