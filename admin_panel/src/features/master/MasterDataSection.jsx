import { Tabs, Card } from "antd";
import { CrownOutlined, BlockOutlined } from "@ant-design/icons";
import JewelleryTypeSection from "../jewellery-types/JewelleryTypeSection.jsx";
import MaterialManager from "../materials/MaterialManager.jsx";

const MasterDataSection = () => {
  const items = [
    {
      key: "1",
      label: (
        <span>
          <CrownOutlined />
          Jewellery Types
        </span>
      ),
      children: <JewelleryTypeSection />,
    },
    {
      key: "2",
      label: (
        <span>
          <BlockOutlined />
          Materials & Purities
        </span>
      ),
      children: <MaterialManager />,
    },
  ];

  return (
    <Card
      title="Master Configuration"
      style={{
        borderRadius: 16,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        border: "none",
        overflow: "hidden",
      }}
      bodyStyle={{ padding: "0 24px 24px" }}
    >
      <Tabs defaultActiveKey="1" items={items} size="large" />
    </Card>
  );
};

export default MasterDataSection;
