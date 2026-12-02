import BannerContent from "@/components/banner/BannerContent";
import { PageContainer } from "@/components/ui/fluvi";
import React from "react";

export default function BannerPage() {
  return (
    <div className="min-h-full flex-1 bg-surface-page">
      <PageContainer>
        <BannerContent />
      </PageContainer>
    </div>
  );
}
