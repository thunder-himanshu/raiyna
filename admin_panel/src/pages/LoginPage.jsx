import { Card, Form, Input, Button, message, Radio } from "antd";
import { useNavigate } from "react-router-dom";
import api from "../api/api.jsx";

const LoginPage = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const endpoint =
        values.role === "boss" ? "/auth/boss/login" : "/auth/employee/login";

      const res = await api.post(endpoint, {
        email: values.email,
        password: values.password,
      });

      localStorage.setItem("token", res.data.tokens.accessToken);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      message.success(`Welcome ${res.data.user.role.toUpperCase()}!`);
      navigate("/");
    } catch (err) {
      message.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Card title="Admin Panel Login" style={{ width: 400 }}>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="role" initialValue="boss">
            <Radio.Group buttonStyle="solid">
              <Radio.Button value="boss">Boss Login</Radio.Button>
              <Radio.Button value="employee">Employee Login</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="email" rules={[{ required: true, type: "email" }]}>
            <Input size="large" placeholder="Email" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true }]}>
            <Input.Password size="large" placeholder="Password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large">
            Login
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
