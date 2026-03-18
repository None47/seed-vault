import { AppTopbar } from "@/components/shared/AppTopbar";
import { ProductEditor } from "@/components/admin/ProductEditor";

export default function NewProductPage() {
  return (
    <>
      <AppTopbar title="Add New Product" />
      <ProductEditor />
    </>
  );
}
