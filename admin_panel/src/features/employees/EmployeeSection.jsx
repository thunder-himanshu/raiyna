// src/features/employees/EmployeeSection.jsx  ← FINAL WORKING VERSION
import { useState } from "react";
import { Button, Modal, Form, Input, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import api from "../../api/api.jsx";
import EmployeeTable from "../../components/EmployeeTable.jsx";

const EmployeeSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = async (values) => {
    try {
      // THIS IS THE KEY FIX – make sure keys are exactly like backend expects
      const payload = {
        name: values.name.trim(),
        email: values.email.toLowerCase().trim(),
        mobile: values.mobile.trim(),
        password: values.password,
      };

      await api.post("/auth/boss/create-employee", payload);
      message.success("Employee created successfully! 🎉");
      form.resetFields();
      setIsModalOpen(false);
      setRefreshKey((prev) => prev + 1); // Refresh table
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create employee";
      message.error(msg);
      console.error("Create employee error:", err.response?.data);
    }
  };

  return (
    <>
      <div style={{ marginBottom: 24, textAlign: "right" }}>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            setIsModalOpen(true);
          }}
        >
          Add New Employee
        </Button>
      </div>

      <EmployeeTable key={refreshKey} />

      <Modal
        title={
          <span style={{ color: "#d4af37", fontWeight: "bold" }}>
            Create New Employee
          </span>
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: "Please enter name" }]}
          >
            <Input size="large" placeholder="Amit Kumar" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Invalid email format" },
            ]}
          >
            <Input size="large" placeholder="amit@company.com" />
          </Form.Item>

          <Form.Item
            name="mobile"
            label="Mobile Number"
            rules={[
              { required: true, message: "Please enter mobile" },
              { pattern: { len: 10 }, message: "Must be 10 digits" },
            ]}
          >
            <Input size="large" placeholder="9999888877" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: "Please enter password" },
              { min: 6, message: "Minimum 6 characters" },
            ]}
          >
            <Input.Password size="large" placeholder="Strong password" />
          </Form.Item>

          <div style={{ textAlign: "right", marginTop: 30 }}>
            <Button
              onClick={() => setIsModalOpen(false)}
              style={{ marginRight: 12 }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={false}
            >
              Create Employee
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default EmployeeSection;
