// src/features/daily-rates/DailyRateSection.jsx - FINAL WITH AUTO REFRESH
import { useState, useEffect } from "react";
import {
  Card,
  Form,
  InputNumber,
  Button,
  message,
  Alert,
  Space,
  Typography,
} from "antd";
import { CrownOutlined } from "@ant-design/icons";
import api from "../../api/api.jsx";

const { Title, Text } = Typography;

const DailyRateSection = () => {
  const [form] = Form.useForm();
  const [currentRate, setCurrentRate] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fetchTodayRate = async () => {
    try {
      const res = await api.get("/daily-rates/today");
      if (res.data.rate) {
        setCurrentRate(res.data.rate);
        form.setFieldsValue(res.data.rate);
      }
    } catch (err) {
      console.log("No rate today yet");
    }
  };

  useEffect(() => {
    fetchTodayRate();
  }, []);

  const handleUpdate = async (values) => {
    setUpdating(true);
    try {
      // SEND AS rates OBJECT — MATCHES YOUR MODEL!
      const payload = {
        rates: {
          gold_24k: values.gold_24k,
          gold_22k: values.gold_22k,
          gold_18k: values.gold_18k,
          silver: values.silver,
          platinum: values.platinum || 0,
        },
      };

      await api.post("/daily-rates/update", payload);
      message.success("Daily rates updated! All prices refreshed!");
      fetchTodayRate();
      window.dispatchEvent(new Event("dailyRateUpdated"));
    } catch (err) {
      message.error(err.response?.data?.message || "Failed");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Card style={{ maxWidth: 900, margin: "24px auto" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <CrownOutlined style={{ fontSize: 48, color: "#d4af37" }} />
        <Title level={2} style={{ color: "#d4af37" }}>
          Daily Metal Rates Update
        </Title>
        <Text type="secondary">Only Boss can update today’s rates</Text>
      </div>

      {currentRate && (
        <Alert
          message={
            <Space>
              <strong>Last Updated:</strong>
              {new Date(currentRate.updatedAt).toLocaleString()}
              by <strong>{currentRate.updatedBy?.name || "Boss"}</strong>
            </Space>
          }
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
      )}

      <Form form={form} layout="vertical" onFinish={handleUpdate}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 16,
          }}
        >
          <Form.Item
            name="gold_24k"
            label="24K Gold (₹/g)"
            rules={[{ required: true }]}
          >
            <InputNumber style={{ width: "100%" }} min={1000} step={10} />
          </Form.Item>
          <Form.Item
            name="gold_22k"
            label="22K Gold (₹/g)"
            rules={[{ required: true }]}
          >
            <InputNumber style={{ width: "100%" }} min={1000} step={10} />
          </Form.Item>
          <Form.Item
            name="gold_18k"
            label="18K Gold (₹/g)"
            rules={[{ required: true }]}
          >
            <InputNumber style={{ width: "100%" }} min={1000} step={10} />
          </Form.Item>
          <Form.Item
            name="silver"
            label="Silver (₹/g)"
            rules={[{ required: true }]}
          >
            <InputNumber style={{ width: "100%" }} min={10} step={1} />
          </Form.Item>
        </div>

        <div style={{ textAlign: "center", marginTop: 40 }}>
          <Button
            type="primary"
            size="large"
            htmlType="submit"
            loading={updating}
            style={{
              minWidth: 300,
              background: "#d4af37",
              borderColor: "#d4af37",
            }}
          >
            Update Rates & Refresh All Prices
          </Button>
        </div>
      </Form>
    </Card>
  );
};

export default DailyRateSection;
