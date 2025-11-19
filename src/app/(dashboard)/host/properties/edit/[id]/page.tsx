// app/(dashboard)/host/properties/edit/[id]/page.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPropertyById } from "@/lib/properties";
import { EditPropertyForm } from "@/components/properties/edit-property-form";

export default async function EditPropertyPage(props: any) {
  const { params } = props
  const user = await getCurrentUser() as { id: string } | null;
  
  if (!user) {
    redirect("/login");
  }

  const property = await getPropertyById(params.id);

  if (!property) {
    redirect("/host/properties");
  }

  // Verify the user owns this property
  if (property.hostId !== user.id) {
    redirect("/host/properties");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Property</h1>
        <p className="text-muted-foreground">
          Update your property details
        </p>
      </div>

      <EditPropertyForm property={property} />
    </div>
  );
}