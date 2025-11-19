// components/properties/edit-property-form.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProperty } from "@/actions/properties";
import { PropertyForm } from "./property-form";
import { Property } from "@prisma/client";

interface EditPropertyFormProps {
  property: Property;
}

export function EditPropertyForm({ property }: EditPropertyFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    
    try {
      const result = await updateProperty(property.id, formData);
      
      if (result.success) {
        router.push("/host/properties");
        router.refresh();
      } else {
        // Handle error
        console.error("Error updating property:", result.error);
      }
    } catch (error) {
      console.error("Error updating property:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PropertyForm
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitButtonText="Update Property"
      initialData={{
        title: property.title,
        description: property.description,
        type: property.type,
        price: property.price,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        maxGuests: property.maxGuests,
        address: property.address,
        city: property.city,
        state: property.state,
        zipCode: property.zipCode,
        country: property.country,
      }}
    />
  );
}