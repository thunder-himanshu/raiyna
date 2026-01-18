// src/components/EmployeeTable.jsx
import { useState, useEffect } from "react";
import { Table, Tag, Space, Button, Popconfirm, message } from "antd";
import { PoweroffOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../api/api.jsx";

const EmployeeTable = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = async () => {
    try {
      const res = await api.get("/admin/employees");
      setEmployees(res.data.employees || []);
    } catch (err) {
      message.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleToggleBlock = async (id, current) => {
    try {
      await api.patch(`/admin/employees/${id}/block`, { isActive: !current });
      message.success(current ? "Employee blocked" : "Employee unblocked");
      fetchEmployees();
    } catch (err) {
      message.error("Action failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/employees/${id}`);
      message.success("Employee deleted");
      fetchEmployees();
    } catch (err) {
      message.error("Delete failed");
    }
  };

  const columns = [
    { title: "Name", dataIndex: "name", key: "name" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Mobile", dataIndex: "mobile", key: "mobile" },
    {
      title: "Status",
      render: (_, record) => (
        <Tag color={record.isActive ? "green" : "red"}>
          {record.isActive ? "Active" : "Blocked"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Space>
          <Button
            type={record.isActive ? "default" : "primary"}
            danger={record.isActive}
            icon={<PoweroffOutlined />}
            onClick={() => handleToggleBlock(record._id, record.isActive)}
          >
            {record.isActive ? "Block" : "Unblock"}
          </Button>
          <Popconfirm
            title="Delete permanently?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => handleDelete(record._id)}
          >
            <Button danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={employees}
      rowKey="_id"
      loading={loading}
      pagination={{ pageSize: 10 }}
      locale={{ emptyText: "No employees yet" }}
    />
  );
};

export default EmployeeTable;
