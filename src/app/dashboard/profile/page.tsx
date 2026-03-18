import { AppTopbar } from "@/components/shared/AppTopbar";
import { ProfileClient } from "@/components/buyer/ProfileClient";
import { requireBuyer } from "@/lib/server";

export default async function ProfilePage() {
  const { buyer } = await requireBuyer();

  const serialized = {
    name: buyer.name,
    email: buyer.email,
    phone: buyer.phone,
    status: buyer.status,
    buyerProfile: buyer.buyerProfile
      ? {
          businessName: buyer.buyerProfile.businessName,
          ownerName: buyer.buyerProfile.ownerName,
          gstin: buyer.buyerProfile.gstin,
          pan: buyer.buyerProfile.pan,
          businessType: buyer.buyerProfile.businessType,
          address: buyer.buyerProfile.address,
          city: buyer.buyerProfile.city,
          state: buyer.buyerProfile.state,
          pincode: buyer.buyerProfile.pincode,
        }
      : null,
    addresses: (buyer.addresses || []).map((a) => ({
      id: a.id,
      label: a.label,
      fullAddress: a.fullAddress,
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      isDefault: a.isDefault,
    })),
  };

  return (
    <>
      <AppTopbar title="Profile Settings" />
      <div className="p-6">
        <ProfileClient {...serialized} />
      </div>
    </>
  );
}
