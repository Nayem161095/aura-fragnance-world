import { Suspense } from "react";
import AuthSlider from "@/components/AuthSlider";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#F8F1EC]" />}>
      <AuthSlider initialMode="login" />
    </Suspense>
  );
}
