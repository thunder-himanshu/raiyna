// src/features/common/WelcomeEmployee.jsx
import { Card } from "antd";
import { getUser } from "../../utils/auth.jsx";

const WelcomeEmployee = () => {
  const user = getUser();

  return (
    <Card style={{ margin: 24 }}>
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <h1 style={{ fontSize: 32, color: "#d4af37", marginBottom: 16 }}>
          Welcome back, {user.name || user.email}!
        </h1>
        <p style={{ fontSize: 18, color: "#666" }}>
          You are logged in as{" "}
          <strong style={{ color: "#1890ff" }}>Employee</strong>
        </p>
        <p style={{ fontSize: 16, color: "#999", marginTop: 24 }}>
          Your product entry & order management panel is ready when you are
        </p>
      </div>
    </Card>
  );
};

export default WelcomeEmployee;
