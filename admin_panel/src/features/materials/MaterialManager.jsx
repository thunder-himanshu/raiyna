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
  Tooltip,
  Select
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, MinusCircleOutlined } from "@ant-design/icons";
import api from "../../api/api.jsx";

const MaterialManager = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [form] = Form.useForm();

  // Rate keys common in the system's Daily Rate logic
  const COMMON_RATE_KEYS = [
    { label: "Gold 24K", value: "gold_24k" },
    { label: "Gold 22K", value: "gold_22k" },
    { label: "Gold 18K", value: "gold_18k" },
    { label: "Silver", value: "silver" },
    { label: "Platinum", value: "platinum" },
  ];

  const fetchMaterials = async () => {
    try {
      const res = await api.get("/materials");
      setMaterials(res.data.materials || []);
    } catch (err) {
      message.error("Failed to load materials");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (editingMaterial) {
        await api.put(`/materials/${editingMaterial._id}`, values);
        message.success("Material updated successfully!");
      } else {
        await api.post("/materials/create", values);
        message.success("Material created successfully!");
      }
      form.resetFields();
      setIsModalOpen(false);
      setEditingMaterial(null);
      fetchMaterials();
    } catch (err) {
      message.error(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/materials/${id}`);
      message.success("Material deleted");
      fetchMaterials();
    } catch (err) {
      message.error("Failed to delete material");
    }
  };

  const columns = [
    {
      title: "Material",
      dataIndex: "name",
      key: "name",
      render: (text) => <Tag color="blue" style={{ fontSize: '14px', padding: '4px 8px' }}>{text}</Tag>,
    },
    {
      title: "Purities & Rates",
      dataIndex: "purities",
      key: "purities",
      render: (purities) => (
        <Space wrap>
          {purities.map((p, idx) => (
            <Tooltip key={idx} title={`Rate Key: ${p.rateKey || 'None'}`}>
              <Tag color="cyan">
                {p.name} {p.rateKey && <span style={{ opacity: 0.6, fontSize: '0.8em' }}>({p.rateKey})</span>}
              </Tag>
            </Tooltip>
          ))}
        </Space>
      ),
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
              setEditingMaterial(record);
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          />
          <Popconfirm
            title="Delete this material?"
            description="This might affect products using it."
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Material & Purity Master"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingMaterial(null);
            form.resetFields();
            setIsModalOpen(true);
          }}
        >
          Add Material
        </Button>
      }
      style={{ margin: 24, borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
    >
      <Table
        columns={columns}
        dataSource={materials}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingMaterial ? "Edit Material" : "Add New Material"}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingMaterial(null);
        }}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ purities: [{ name: "" }] }}>
          <Form.Item
            name="name"
            label="Material Name"
            rules={[{ required: true, message: "Please enter material name" }]}
          >
            <Input placeholder="e.g. Gold" />
          </Form.Item>

          <Form.List name="purities"
            rules={[
              {
                validator: async (_, purities) => {
                  if (!purities || purities.length < 1) {
                    return Promise.reject(new Error('At least one purity is required'));
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <>
                <div style={{ marginBottom: 8, fontWeight: 500 }}>Purities</div>
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      rules={[{ required: true, message: 'Missing purity' }]}
                      style={{ width: 150 }}
                    >
                      <Input placeholder="e.g. 24K" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'rateKey']}
                      style={{ width: 200 }}
                      tooltip="Select the daily rate key to map this purity to"
                    >
                      <Select placeholder="Rate Key (Optional)" allowClear>
                        {COMMON_RATE_KEYS.map(k => (
                          <Select.Option key={k.value} value={k.value}>{k.label}</Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <MinusCircleOutlined onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    Add Purity Variant
                  </Button>
                  <Form.ErrorList errors={errors} />
                </Form.Item>
              </>
            )}
          </Form.List>

          <Form.Item style={{ textAlign: "right", marginTop: 24, marginBottom: 0 }}>
            <Button onClick={() => setIsModalOpen(false)} style={{ marginRight: 8 }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              {editingMaterial ? "Update" : "Create"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default MaterialManager;
