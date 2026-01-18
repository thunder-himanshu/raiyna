// src/features/jewellery-types/JewelleryTypeSection.jsx
import { useState, useEffect } from "react";
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Tag,
  Space,
  Popconfirm,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../../api/api.jsx";

const JewelleryTypeSection = () => {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [form] = Form.useForm();

  const fetchTypes = async () => {
    try {
      const res = await api.get("/jewellery-types");
      setTypes(res.data.types || []);
    } catch (err) {
      message.error("Failed to load jewellery types");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (editingType) {
        message.info("Update feature coming soon");
        return;
      }
      await api.post("/jewellery-types/create", values);
      message.success("Jewellery type created!");
      form.resetFields();
      setIsModalOpen(false);
      fetchTypes();
    } catch (err) {
      message.error(err.response?.data?.message || "Failed");
    }
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text) => <Tag color="gold">{text}</Tag>,
    },
    {
      title: "Slug",
      dataIndex: "slug",
      key: "slug",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
    },
    {
      title: "Actions",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingType(record);
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          />
          <Popconfirm title="Delete this type?" okText="Yes" cancelText="No">
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Jewellery Types Master"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingType(null);
            form.resetFields();
            setIsModalOpen(true);
          }}
        >
          Add Type
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={types}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingType ? "Edit Type" : "Add New Jewellery Type"}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingType(null);
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Type Name" rules={[{ required: true }]}>
            <Input placeholder="Ring, Earring, Pendant..." />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item style={{ textAlign: "right", marginBottom: 0 }}>
            <Button
              onClick={() => setIsModalOpen(false)}
              style={{ marginRight: 8 }}
            >
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              {editingType ? "Update" : "Create"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default JewelleryTypeSection; // ← THIS LINE WAS MISSING OR WRONG!
