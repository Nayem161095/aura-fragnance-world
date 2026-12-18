import { Suspense } from "react";
import AuthSlider from "@/components/AuthSlider";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#F8F1EC]" />}>
      <AuthSlider initialMode="register" />
    </Suspense>
  );
}
