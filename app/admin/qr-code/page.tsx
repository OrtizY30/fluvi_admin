import QrContent from "@/components/qr-code/QrContent";
import { PageContainer } from "@/components/ui/fluvi";

export default function QrCodePage() {
  return (
    <div className="flex h-full flex-1 flex-col overflow-y-auto bg-surface-page pb-16 md:pb-0">
      <PageContainer>
        <QrContent />
      </PageContainer>
    </div>
  );
}
