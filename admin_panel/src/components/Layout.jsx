// src/components/Layout.jsx
import { Layout, Menu, Avatar, Dropdown } from "antd";
import {
  UserOutlined,
  LogoutOutlined,
  TeamOutlined,
  CrownOutlined,
  GoldOutlined,
  AppstoreOutlined,
  PlusCircleOutlined,
  DatabaseOutlined,
} from "@ant-design/icons";
import { getUser, logout } from "../utils/auth.jsx";
import { useNavigate, useLocation } from "react-router-dom";

const { Header, Content, Sider } = Layout;

const MainLayout = ({ children }) => {
  const user = getUser();
  const navigate = useNavigate();
  const location = useLocation();

  // BOSS ONLY MENU ITEMS
  const bossMenuItems = [
    { key: "/employees", icon: <TeamOutlined />, label: "Employees" },
    {
      key: "/masters",
      icon: <DatabaseOutlined />,
      label: "Master Data",
    },
    { key: "/daily-rates", icon: <GoldOutlined />, label: "Daily Rates" }, // NEW!
    { key: "/add-product", icon: <PlusCircleOutlined />, label: "Add Product" },
    { key: "/products", icon: <AppstoreOutlined />, label: "Products" },
  ];

  // EMPLOYEE ONLY MENU (No Add Product!)
  const employeeMenuItems = [
    { key: "/add-product", icon: <PlusCircleOutlined />, label: "Add Product" },
    { key: "/products", icon: <AppstoreOutlined />, label: "Products" },
  ];

  const menuItems = user.role === "boss" ? bossMenuItems : employeeMenuItems;

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const logoutMenu = (
    <Menu>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={logout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider width={240} style={{ background: "#001529" }}>
        <div
          style={{
            color: "white",
            padding: "24px 16px",
            fontSize: 20,
            fontWeight: "bold",
            textAlign: "center",
            borderBottom: "1px solid #333",
          }}
        >
          {user.role === "boss" ? "BOSS" : "EMPLOYEE"} PANEL
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Dropdown overlay={logoutMenu} trigger={["click"]}>
            <div
              style={{
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              <Avatar
                icon={<UserOutlined />}
                style={{ backgroundColor: "#d4af37" }}
              />
              <span style={{ marginLeft: 12, fontWeight: 500 }}>
                {user.name || user.email}
              </span>
            </div>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: 24,
            background: "#fff",
            borderRadius: 8,
            padding: 24,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
