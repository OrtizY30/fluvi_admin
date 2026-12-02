import QRCode from "react-qr-code";

type QrPanelProps = {
  value: string;
  fgColor?: string;
  bgColor?: string;
  size?: number;
};

const QrPanel = ({ value, fgColor = "#1E1B1A", bgColor = "#FFFFFF", size = 200 }: QrPanelProps) => {
  return (
    <div className="inline-block rounded-sm p-3" style={{ background: bgColor }}>
      <QRCode value={value} size={size} title={value} fgColor={fgColor} bgColor={bgColor} />
    </div>
  );
};

export default QrPanel;
