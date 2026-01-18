// src/components/JewelleryTypeManager.jsx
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
import api from "../api/api.jsx";

const JewelleryTypeManager = ({ fetchEmployees }) => {
  // we reuse fetchEmployees pattern
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [form] = Form.useForm();

  const fetchTypes = async () => {
    try {
      const res = await api.get("/jewellery-types");
      setTypes(res.data.types);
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
        // Update logic for update later if needed
        message.info("Update coming soon");
      } else {
        await api.post("/jewellery-types/create", values);
        message.success("Jewellery type created successfully!");
      }
      form.resetFields();
      setIsModalOpen(false);
      setEditingType(null);
      fetchTypes();
    } catch (err) {
      message.error(err.response?.data?.message || "Failed to create type");
    }
  };

  const columns = [
    {
      title: "Type Name",
      dataIndex: "name",
      key: "name",
      render: (text) => (
        <Tag color="gold" style={{ fontWeight: "bold" }}>
          {text}
        </Tag>
      ),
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
          <Popconfirm
            title="Delete this type?"
            description="Products using this type may break!"
            okText="Delete"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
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
            Add New Type
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={types}
          rowKey="slug"
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      {/* CREATE / EDIT MODAL */}
      <Modal
        title={editingType ? "Edit Jewellery Type" : "Add New Jewellery Type"}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingType(null);
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Type Name"
            rules={[{ required: true, message: "Please enter type name" }]}
          >
            <Input placeholder="e.g. Ring, Earring, Pendant, Bracelet, Anklet" />
          </Form.Item>
          <Form.Item name="description" label="Description (Optional)">
            <Input.TextArea
              rows={3}
              placeholder="Describe this jewellery type..."
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
            <Button
              onClick={() => setIsModalOpen(false)}
              style={{ marginRight: 8 }}
            >
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              {editingType ? "Update" : "Create"} Type
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default JewelleryTypeManager;
