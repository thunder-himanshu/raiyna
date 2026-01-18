// src/features/products/ProductFormSection.jsx - UPDATED WITH ALL DESCRIPTION SECTIONS
import { useState, useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Select,
  InputNumber,
  Upload,
  Button,
  message,
  Space,
  Typography,
  Divider,
  Statistic,
  Row,
  Col,
  Alert,
  Tag,
  Steps,
  Tooltip,
  Image,
  Collapse,
} from "antd";
import {
  UploadOutlined,
  PlusOutlined,
  InfoCircleOutlined,
  DollarOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  GoldOutlined,
  PercentageOutlined,
  DeleteOutlined,
  UnorderedListOutlined,
  BookOutlined,
  ToolOutlined,
  SafetyOutlined,
} from "@ant-design/icons";
import api from "../../api/api.jsx";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { Panel } = Collapse;

const OCCASIONS = [
  "Office Wear",
  "Daily Wear",
  "Party Wear",
  "Bridal Silver",
  "Festival Collection",
  "Corporate Gifts",
  "Casual",
  "Formal",
];

const SPECIAL_COLLECTIONS = [
  "none",
  "Indian God Idols",
  "Zodiac Jewelry",
  "Sterling Silver Coins",
  "Couple Bands",
  "Custom Designs",
];

const ProductFormSection = () => {
  const [form] = Form.useForm();
  const [types, setTypes] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [todayRate, setTodayRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState({});
  const [currentStep, setCurrentStep] = useState(0);
  const [imageList, setImageList] = useState([]);
  const [featuresList, setFeaturesList] = useState([""]);

  useEffect(() => {
    const fetchData = async () => {
      try {
  const [typesRes, rateRes, materialsRes] = await Promise.all([
          api.get("/jewellery-types"),
          api.get("/daily-rates/today").catch(() => ({ data: { rate: null } })),
          api.get("/materials").catch(() => ({ data: { materials: [] } })),
        ]);
        setTypes(typesRes.data.types || []);
        setMaterials(materialsRes.data.materials || []);
        if (rateRes.data.rate?.rates) setTodayRate(rateRes.data.rate.rates);
      } catch (err) {
        console.error("❌ Failed to load initial data:", err);
        message.error("Failed to load initial data");
      }
    };
    fetchData();
  }, []);

  // LIVE PRICE CALCULATION — ALL DYNAMIC!
  const values = Form.useWatch([], form);
  useEffect(() => {
    if (!todayRate || !values?.weight || !values?.purity) {
      setPreview({});
      return;
    }

// Find selected material to map rate key
    const selectedMat = materials.find((m) => m.name === values.material);
    const selectedPurityObj = selectedMat?.purities.find(
      (p) => p.name === values.purity
    );

    let ratePerGram = 0;
    
    if (selectedPurityObj?.rateKey) {
      ratePerGram = todayRate[selectedPurityObj.rateKey] || 0;
    } else {
      // Fallback for legacy or unmapped values
      const rateMap = {
        "24K": todayRate.gold_24k,
        "22K": todayRate.gold_22k,
        "18K": todayRate.gold_18k,
        "925": todayRate.silver,
        "SILVER": todayRate.silver,
        "PLATINUM": todayRate.platinum || 0,
      };
      ratePerGram = rateMap[values.purity] || 0;
      if (!ratePerGram && values.purity?.includes("925"))
        ratePerGram = todayRate.silver;
    }

    const basePrice = Math.round(values.weight * ratePerGram);
    const making = Math.round(
      (basePrice * (values.making_charges_percentage || 12)) / 100
    );
    const plating = values.plating_fees || 0;
    const extra = values.additional_charges || 0;

    const mrp = basePrice + making + plating + extra;
    const discount = Math.round(
      (mrp * (values.discount_percentage || 0)) / 100
    );
    const afterDiscount = mrp - discount;

    const gstRate = values.gst_percentage || 3;
    const gst = Math.round((afterDiscount * gstRate) / 100);
    const final = afterDiscount + gst;

    setPreview({
      basePrice,
      making,
      plating,
      extra,
      mrp,
      discount,
      afterDiscount,
      gst,
      gstRate,
      final,
      ratePerGram,
    });
  }, [values, todayRate]);

  // Handle features array
  const handleAddFeature = () => {
    setFeaturesList([...featuresList, ""]);
  };

  const handleRemoveFeature = (index) => {
    if (featuresList.length > 1) {
      const newList = [...featuresList];
      newList.splice(index, 1);
      setFeaturesList(newList);
    }
  };

  const handleFeatureChange = (index, value) => {
    const newList = [...featuresList];
    newList[index] = value;
    setFeaturesList(newList);
  };

  // Handle form submission with FormData
  const handleSubmit = async (formValues) => {
    setLoading(true);
    setUploading(true);

    try {
      const formData = new FormData();

      // Filter out empty features and trim
      const filteredFeatures = featuresList
        .map((feature) => feature.trim())
        .filter((feature) => feature !== "");

      // Prepare all data
      const productData = {
        ...formValues,
        features: filteredFeatures,
        jewellery_gender: formValues.jewellery_gender || "unisex",
        plating: formValues.plating || "none",
        occasion: formValues.occasion || "Daily Wear",
        special_collection: formValues.special_collection || "none",
        making_charges_percentage: formValues.making_charges_percentage || 12,
        discount_percentage: formValues.discount_percentage || 0,
        gst_percentage: formValues.gst_percentage || 3,
        jewellery_quantity: formValues.jewellery_quantity || 1,
        plating_fees: formValues.plating_fees || 0,
        additional_charges: formValues.additional_charges || 0,
      };

      // Append all form fields except images
      Object.keys(productData).forEach((key) => {
        if (key !== "jewellery_images") {
          const value = productData[key];
          if (value === undefined || value === null) return;

          // Handle arrays (convert to JSON string)
          if (Array.isArray(value)) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value);
          }
        }
      });

      // Append image files
      imageList.forEach((file) => {
        if (file.originFileObj) {
          formData.append("jewellery_images", file.originFileObj);
        }
      });

      console.log("📤 Submitting product with:", {
        name: productData.name,
        material: productData.material,
        purity: productData.purity,
        weight: productData.weight,
        featuresCount: filteredFeatures.length,
        imageCount: imageList.length,
      });

      const response = await api.post("/jewellery/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      message.success("✅ Product created successfully!");

      // Reset form
      form.resetFields();
      setImageList([]);
      setFeaturesList([""]);
      setPreview({});
      setCurrentStep(0);

      console.log("✅ Product created:", response.data);
    } catch (err) {
      console.error("❌ Creation failed:", err);
      message.error(err.response?.data?.message || "Creation failed");
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  // Upload properties
  const uploadProps = {
    listType: "picture-card",
    multiple: true,
    fileList: imageList,
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("You can only upload image files!");
        return false;
      }

      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error("Image must be smaller than 10MB!");
        return false;
      }

      return true;
    },
    onChange: ({ fileList }) => {
      setImageList(fileList);
    },
    onRemove: (file) => {
      const newFileList = imageList.filter((item) => item.uid !== file.uid);
      setImageList(newFileList);
    },
    customRequest: ({ file, onSuccess }) => {
      setTimeout(() => {
        onSuccess("ok");
      }, 0);
    },
    showUploadList: {
      showRemoveIcon: true,
      showPreviewIcon: true,
    },
  };

  const steps = [
    {
      title: "Basic Info",
      icon: <GoldOutlined />,
    },
    {
      title: "Pricing",
      icon: <DollarOutlined />,
    },
    {
      title: "Review",
      icon: <CheckCircleOutlined />,
    },
  ];

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        minHeight: "100vh",
        padding: "24px",
      }}
    >
      <Card
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          borderRadius: 16,
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          border: "none",
          overflow: "hidden",
        }}
        bodyStyle={{ padding: 0 }}
      >
        {/* Header Section */}
        <div
          style={{
            background: "linear-gradient(135deg, #d4af37 0%, #f7ef8a 100%)",
            padding: "32px 40px",
            textAlign: "center",
          }}
        >
          <Title
            level={1}
            style={{
              color: "#fff",
              margin: 0,
              fontSize: "2.5rem",
              fontWeight: 700,
              textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
            }}
          >
            Add New Jewellery Product
          </Title>
          <Text
            style={{
              color: "rgba(255,255,255,0.9)",
              fontSize: "1.1rem",
              display: "block",
              marginTop: 8,
            }}
          >
            Create stunning jewellery products with live pricing
          </Text>
        </div>

        {/* Progress Steps */}
        <div style={{ padding: "24px 40px 0" }}>
          <Steps current={currentStep} size="small">
            {steps.map((step, index) => (
              <Steps.Step key={index} title={step.title} icon={step.icon} />
            ))}
          </Steps>
        </div>

        {/* Rate Alert */}
        <div style={{ padding: "0 40px", marginTop: 24 }}>
          {todayRate ? (
            <Alert
              message={
                <Space size="large">
                  <Tag
                    color="gold"
                    style={{ fontSize: "14px", padding: "8px 16px" }}
                  >
                    <strong>
                      24K: ₹{todayRate.gold_24k?.toLocaleString()}/g
                    </strong>
                  </Tag>
                  <Tag
                    color="gold"
                    style={{ fontSize: "14px", padding: "8px 16px" }}
                  >
                    <strong>
                      22K: ₹{todayRate.gold_22k?.toLocaleString()}/g
                    </strong>
                  </Tag>
                  <Tag
                    color="default"
                    style={{ fontSize: "14px", padding: "8px 16px" }}
                  >
                    <strong>
                      Silver: ₹{todayRate.silver?.toLocaleString()}/g
                    </strong>
                  </Tag>
                  {todayRate.platinum > 0 && (
                    <Tag
                      color="blue"
                      style={{ fontSize: "14px", padding: "8px 16px" }}
                    >
                      <strong>
                        Platinum: ₹{todayRate.platinum?.toLocaleString()}/g
                      </strong>
                    </Tag>
                  )}
                </Space>
              }
              type="success"
              showIcon={false}
              style={{
                borderRadius: 12,
                background: "linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%)",
                border: "1px solid #b7eb8f",
              }}
            />
          ) : (
            <Alert
              message="Daily rates not set! Please update rates for accurate pricing."
              type="warning"
              showIcon
              style={{ borderRadius: 12 }}
            />
          )}
        </div>

        {/* Main Form */}
        <div style={{ padding: "32px 40px" }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            size="large"
            requiredMark="optional"
            initialValues={{
              jewellery_gender: "unisex",
              plating: "none",
              making_charges_percentage: 12,
              discount_percentage: 0,
              gst_percentage: 3,
              jewellery_quantity: 1,
              occasion: "Daily Wear",
              special_collection: "none",
              plating_fees: 0,
              additional_charges: 0,
              is_hosted: false,
            }}
          >
            <Row gutter={32}>
              {/* Left Column - Product Details */}
              <Col span={12}>
                <Card
                  title={
                    <Space>
                      <GoldOutlined style={{ color: "#d4af37" }} />
                      <span style={{ fontSize: "18px", fontWeight: 600 }}>
                        Product Details
                      </span>
                    </Space>
                  }
                  style={{ borderRadius: 12, border: "1px solid #f0f0f0" }}
                  bodyStyle={{ padding: "24px" }}
                >
                  <Form.Item
                    name="name"
                    label="Product Name"
                    rules={[
                      { required: true, message: "Please enter product name" },
                      { min: 2, message: "Name must be at least 2 characters" },
                    ]}
                  >
                    <Input
                      placeholder="e.g., 22K Gold Diamond Ring with Emerald"
                      style={{ borderRadius: 8 }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="jewellery_type"
                    label="Category"
                    rules={[
                      { required: true, message: "Please select category" },
                    ]}
                  >
                    <Select
                      placeholder="Select product category"
                      style={{ borderRadius: 8 }}
                    >
                      {types.map((t) => (
                        <Option key={t._id} value={t._id}>
                          {t.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="jewellery_gender" label="Gender">
                        <Select style={{ borderRadius: 8 }}>
                          <Option value="men">Men</Option>
                          <Option value="women">Women</Option>
                          <Option value="unisex">Unisex</Option>
                          <Option value="kids">Kids</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="plating" label="Plating">
                        <Select style={{ borderRadius: 8 }}>
                          <Option value="none">None</Option>
                          <Option value="gold_plated">Gold Plated</Option>
                          <Option value="rose_gold">Rose Gold</Option>
                          <Option value="rhodium">Rhodium</Option>
                          <Option value="black_rhodium">Black Rhodium</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="occasion" label="Occasion">
                        <Select style={{ borderRadius: 8 }}>
                          {OCCASIONS.map((oc) => (
                            <Option key={oc} value={oc}>
                              {oc}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="special_collection"
                        label="Special Collection"
                      >
                        <Select style={{ borderRadius: 8 }}>
                          {SPECIAL_COLLECTIONS.map((sc) => (
                            <Option key={sc} value={sc}>
                              {sc === "none" ? "None" : sc}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Collapse for Description Sections */}
                  <Collapse
                    defaultActiveKey={["1", "2", "3", "4", "5"]}
                    style={{ marginBottom: 16 }}
                  >
                    {/* Overview (Short Description) */}
                    <Panel
                      header={
                        <Space>
                          <BookOutlined /> Overview
                        </Space>
                      }
                      key="1"
                    >
                      <Form.Item
                        name="shortDescription"
                        label="Short Description"
                        rules={[
                          { max: 200, message: "Cannot exceed 200 characters" },
                        ]}
                      >
                        <TextArea
                          rows={3}
                          placeholder="Brief overview of the product (max 200 characters)"
                          style={{ borderRadius: 8 }}
                          maxLength={200}
                          showCount
                        />
                      </Form.Item>
                    </Panel>

                    {/* Description (Full Story) */}
                    <Panel
                      header={
                        <Space>
                          <BookOutlined /> Description
                        </Space>
                      }
                      key="2"
                    >
                      <Form.Item
                        name="description"
                        label="Full Description"
                        rules={[
                          {
                            max: 2000,
                            message: "Cannot exceed 2000 characters",
                          },
                        ]}
                      >
                        <TextArea
                          rows={5}
                          placeholder="Detailed description of the product..."
                          style={{ borderRadius: 8 }}
                          maxLength={2000}
                          showCount
                        />
                      </Form.Item>
                    </Panel>

                    {/* Features (Bullet Points) */}
                    <Panel
                      header={
                        <Space>
                          <UnorderedListOutlined /> Features
                        </Space>
                      }
                      key="3"
                    >
                      <div style={{ marginBottom: 16 }}>
                        <Text type="secondary">
                          Add key features as bullet points
                        </Text>
                      </div>
                      {featuresList.map((feature, index) => (
                        <div
                          key={index}
                          style={{ marginBottom: 8, display: "flex", gap: 8 }}
                        >
                          <Input
                            placeholder={`Feature ${index + 1}`}
                            value={feature}
                            onChange={(e) =>
                              handleFeatureChange(index, e.target.value)
                            }
                            style={{ flex: 1 }}
                          />
                          {featuresList.length > 1 && (
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleRemoveFeature(index)}
                            />
                          )}
                        </div>
                      ))}
                      <Button
                        type="dashed"
                        onClick={handleAddFeature}
                        icon={<PlusOutlined />}
                        style={{ width: "100%", marginTop: 8 }}
                      >
                        Add Feature
                      </Button>
                    </Panel>

                    {/* Specifications */}
                    <Panel
                      header={
                        <Space>
                          <ToolOutlined /> Specifications
                        </Space>
                      }
                      key="4"
                    >
                      <Form.Item
                        name="specifications"
                        label="Technical Specifications"
                      >
                        <TextArea
                          rows={4}
                          placeholder="Enter technical specifications..."
                          style={{ borderRadius: 8 }}
                        />
                      </Form.Item>
                    </Panel>

                    {/* Care & Warranty */}
                    <Panel
                      header={
                        <Space>
                          <SafetyOutlined /> Care & Warranty
                        </Space>
                      }
                      key="5"
                    >
                      <Form.Item
                        name="careWarranty"
                        label="Care Instructions & Warranty"
                      >
                        <TextArea
                          rows={4}
                          placeholder="Enter care instructions and warranty details..."
                          style={{ borderRadius: 8 }}
                        />
                      </Form.Item>
                    </Panel>
                  </Collapse>

                  <Form.Item label="Product Images">
                    <div style={{ marginBottom: 8 }}>
                      <Text type="secondary">
                        Upload product images (Max 10 images, 10MB each)
                      </Text>
                    </div>
                    <Upload {...uploadProps}>
                      {imageList.length >= 10 ? (
                        <div>
                          <Text type="secondary">
                            Maximum 10 images reached
                          </Text>
                        </div>
                      ) : (
                        <div style={{ padding: "16px" }}>
                          <PlusOutlined
                            style={{ fontSize: "20px", color: "#d4af37" }}
                          />
                          <div style={{ marginTop: 8, color: "#666" }}>
                            Upload Images
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#999",
                              marginTop: 4,
                            }}
                          >
                            {imageList.length}/10
                          </div>
                        </div>
                      )}
                    </Upload>
                  </Form.Item>
                </Card>
              </Col>

              {/* Right Column - Metal & Pricing */}
              <Col span={12}>
                <Card
                  title={
                    <Space>
                      <DollarOutlined style={{ color: "#d4af37" }} />
                      <span style={{ fontSize: "18px", fontWeight: 600 }}>
                        Metal & Pricing
                      </span>
                    </Space>
                  }
                  style={{ borderRadius: 12, border: "1px solid #f0f0f0" }}
                  bodyStyle={{ padding: "24px" }}
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="material"
                        label="Material"
                        rules={[
                          { required: true, message: "Please select material" },
                        ]}
                      >
                        <Select
                          style={{ borderRadius: 8 }}
                          onChange={() => form.setFieldsValue({ purity: null })} // Reset purity on material change
                        >
                          {materials.map((m) => (
                            <Option key={m._id} value={m.name}>
                              {m.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="purity"
                        label="Purity"
                        rules={[
                          { required: true, message: "Please select purity" },
                        ]}
                      >
                        <Select style={{ borderRadius: 8 }}>
                          {materials
                            .find((m) => m.name === form.getFieldValue("material"))
                            ?.purities.map((p) => (
                              <Option key={p.name} value={p.name}>
                                {p.name}
                              </Option>
                            ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    name="weight"
                    label="Weight (grams)"
                    rules={[
                      { required: true, message: "Please enter weight" },
                      {
                        type: "number",
                        min: 0.1,
                        message: "Weight must be at least 0.1g",
                      },
                    ]}
                  >
                    <InputNumber
                      min={0.1}
                      step={0.01}
                      style={{ width: "100%" }}
                      placeholder="0.00"
                    />
                  </Form.Item>

                  <Divider orientation="left" style={{ color: "#d4af37" }}>
                    <SettingOutlined /> Charges & Fees
                  </Divider>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="making_charges_percentage"
                        label="Making Charges %"
                      >
                        <InputNumber
                          min={0}
                          max={100}
                          style={{ width: "100%" }}
                          addonAfter="%"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="discount_percentage" label="Discount %">
                        <InputNumber
                          min={0}
                          max={100}
                          style={{ width: "100%" }}
                          addonAfter="%"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="plating_fees" label="Plating Fee (₹)">
                        <InputNumber min={0} style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="additional_charges"
                        label="Additional Charges (₹)"
                      >
                        <InputNumber min={0} style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="gst_percentage" label="GST %">
                        <InputNumber
                          min={0}
                          max={100}
                          style={{ width: "100%" }}
                          addonAfter="%"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="jewellery_quantity"
                        label="Stock Quantity"
                      >
                        <InputNumber min={1} style={{ width: "100%" }} />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>

            {/* LIVE PRICE PREVIEW */}
            {preview.final > 0 && (
              <Card
                style={{
                  marginTop: 32,
                  background:
                    "linear-gradient(135deg, #fff9e6 0%, #fff1b8 100%)",
                  border: "2px solid #d4af37",
                  borderRadius: 16,
                }}
                bodyStyle={{ padding: "32px" }}
              >
                <Title
                  level={3}
                  style={{
                    textAlign: "center",
                    color: "#d4af37",
                    marginBottom: 32,
                  }}
                >
                  💎 Live Price Preview
                </Title>
                <Row gutter={32} justify="center">
                  <Col>
                    <Statistic
                      title="Base Price"
                      value={preview.basePrice}
                      prefix="₹"
                      valueStyle={{ color: "#1890ff" }}
                    />
                  </Col>
                  <Col>
                    <Statistic
                      title="Making Charges"
                      value={preview.making}
                      prefix="₹"
                      valueStyle={{ color: "#fa8c16" }}
                    />
                  </Col>
                  <Col>
                    <Statistic
                      title="MRP"
                      value={preview.mrp}
                      prefix="₹"
                      valueStyle={{ color: "#722ed1" }}
                    />
                  </Col>
                  <Col>
                    <Statistic
                      title="Discount"
                      value={preview.discount}
                      prefix="-₹"
                      valueStyle={{ color: "#52c41a" }}
                    />
                  </Col>
                  <Col>
                    <Statistic
                      title={`GST (${preview.gstRate}%)`}
                      value={preview.gst}
                      prefix="₹"
                      valueStyle={{ color: "#fa541c" }}
                    />
                  </Col>
                  <Col>
                    <Statistic
                      title="Final Price"
                      value={preview.final}
                      prefix="₹"
                      valueStyle={{
                        color: "#d4af37",
                        fontSize: 28,
                        fontWeight: "bold",
                      }}
                    />
                  </Col>
                </Row>
                {preview.ratePerGram && (
                  <div style={{ textAlign: "center", marginTop: 16 }}>
                    <Text type="secondary">
                      Calculated at ₹{preview.ratePerGram?.toLocaleString()}/g
                      for {values?.weight}g {values?.material} {values?.purity}
                    </Text>
                  </div>
                )}
              </Card>
            )}

            {/* Submit Button */}
            <div style={{ textAlign: "center", marginTop: 40 }}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                disabled={uploading}
                style={{
                  minWidth: 280,
                  height: 50,
                  borderRadius: 25,
                  background:
                    "linear-gradient(135deg, #d4af37 0%, #f7ef8a 100%)",
                  border: "none",
                  fontSize: "16px",
                  fontWeight: 600,
                  boxShadow: "0 4px 14px rgba(212, 175, 55, 0.4)",
                }}
              >
                {loading
                  ? "Creating Product..."
                  : "✨ Create Jewellery Product"}
              </Button>
              {uploading && (
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">
                    Uploading {imageList.length} images... Please wait
                  </Text>
                </div>
              )}
            </div>
          </Form>
        </div>
      </Card>
    </div>
  );
};

export default ProductFormSection;
