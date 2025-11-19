// actions/properties.ts
"use server";

import { getCurrentUser } from "@/lib/auth";
import { propertySchema } from "@/lib/validations/property";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createProperty(formData: FormData) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    const rawData = {
      title: formData.get("title"),
      description: formData.get("description"),
      type: formData.get("type"),
      price: parseFloat(formData.get("price") as string),
      bedrooms: parseInt(formData.get("bedrooms") as string),
      bathrooms: parseFloat(formData.get("bathrooms") as string),
      maxGuests: parseInt(formData.get("maxGuests") as string),
      address: formData.get("address"),
      city: formData.get("city"),
      state: formData.get("state"),
      zipCode: formData.get("zipCode"),
      country: formData.get("country"),
    };

    const validatedData = propertySchema.parse(rawData);

    const property = await db.property.create({
      data: {
        ...validatedData,
        hostId: user.id,
      },
    });

    revalidatePath("/host/properties");
    return { success: true, property };
  } catch (error) {
    console.error("Error creating property:", error);
    return { success: false, error: "Failed to create property" };
  }
}

export async function updateProperty(id: string, formData: FormData) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    // Verify ownership
    const existingProperty = await db.property.findFirst({
      where: { id, hostId: user.id },
    });

    if (!existingProperty) {
      return { success: false, error: "Property not found" };
    }

    const rawData = {
      title: formData.get("title"),
      description: formData.get("description"),
      type: formData.get("type"),
      price: parseFloat(formData.get("price") as string),
      bedrooms: parseInt(formData.get("bedrooms") as string),
      bathrooms: parseFloat(formData.get("bathrooms") as string),
      maxGuests: parseInt(formData.get("maxGuests") as string),
      address: formData.get("address"),
      city: formData.get("city"),
      state: formData.get("state"),
      zipCode: formData.get("zipCode"),
      country: formData.get("country"),
    };

    const validatedData = propertySchema.parse(rawData);

    const property = await db.property.update({
      where: { id },
      data: validatedData,
    });

    revalidatePath("/host/properties");
    return { success: true, property };
  } catch (error) {
    console.error("Error updating property:", error);
    return { success: false, error: "Failed to update property" };
  }
}