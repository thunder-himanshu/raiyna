// src/features/products/UpdateProductModal.jsx - UPDATED WITH ALL DESCRIPTION SECTIONS
import { useState, useEffect } from "react";
import {
  Modal,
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
  Row,
  Col,
  Card,
  Tag,
  Tooltip,
  Image,
  Switch,
  Alert,
  Popconfirm,
  Collapse,
} from "antd";
import {
  EditOutlined,
  UploadOutlined,
  PlusOutlined,
  InfoCircleOutlined,
  DollarOutlined,
  PercentageOutlined,
  GoldOutlined,
  DeleteOutlined,
  CloseOutlined,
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

const UpdateProductModal = ({ product, visible, onClose, onUpdate }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingImages, setDeletingImages] = useState({});
  const [preview, setPreview] = useState({});
  const [todayRate, setTodayRate] = useState(null);
  const [types, setTypes] = useState([]);
  const [imageList, setImageList] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [featuresList, setFeaturesList] = useState([]);

  // Get base URL from environment variables (Vite)
  const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  // Initialize form with product data
  useEffect(() => {
    if (product && visible) {
      // Set features list from product data
      const productFeatures = product.features || [];
      setFeaturesList(productFeatures.length > 0 ? productFeatures : [""]);

      form.setFieldsValue({
        name: product.name,
        jewellery_type: product.jewellery_type?._id,
        jewellery_gender: product.jewellery_gender || "unisex",
        material: product.material,
        purity: product.purity,
        weight: product.weight,
        plating: product.plating || "none",
        // Description fields
        shortDescription: product.shortDescription || "",
        description: product.description || "",
        specifications: product.specifications || "",
        careWarranty: product.careWarranty || "",
        // Pricing fields
        making_charges_percentage: product.making_charges_percentage || 12,
        discount_percentage: product.discount_percentage || 0,
        plating_fees: product.plating_fees || 0,
        additional_charges: product.additional_charges || 0,
        gst_percentage: product.gst_percentage || 3,
        jewellery_quantity: product.jewellery_quantity || 1,
        is_hosted: product.is_hosted || false,
        // Occasion fields
        occasion: product.occasion || "Daily Wear",
        special_collection: product.special_collection || "none",
      });

      // Set existing images from product with full URLs
      if (product.jewellery_images && product.jewellery_images.length > 0) {
        const existingImageFiles = product.jewellery_images.map(
          (img, index) => ({
            uid: `existing-${index}`,
            name: `existing-image-${index}.jpg`,
            status: "done",
            url: `${baseUrl}${img}`,
            thumbUrl: `${baseUrl}${img}`,
            isExisting: true,
            originalPath: img,
            imageId: `existing-${index}`,
          })
        );
        setExistingImages(existingImageFiles);
        setImageList(existingImageFiles);
      } else {
        setExistingImages([]);
        setImageList([]);
      }

      setPreview({});
    }
  }, [product, visible, form, baseUrl]);

  // Fetch types and today's rate
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [typesRes, rateRes] = await Promise.all([
          api.get("/jewellery-types"),
          api.get("/daily-rates/today").catch(() => ({ data: { rate: null } })),
        ]);
        setTypes(typesRes.data.types || []);
        if (rateRes.data.rate?.rates) setTodayRate(rateRes.data.rate.rates);
      } catch (err) {
        console.error("Failed to load initial data:", err);
      }
    };
    if (visible) fetchData();
  }, [visible]);

  // Live price calculation
  const values = Form.useWatch([], form);
  useEffect(() => {
    if (!todayRate || !values?.weight || !values?.purity) {
      setPreview({});
      return;
    }

    const rateMap = {
      "24K": todayRate.gold_24k,
      "22K": todayRate.gold_22k,
      "18K": todayRate.gold_18k,
      925: todayRate.silver,
      SILVER: todayRate.silver,
      PLATINUM: todayRate.platinum || 0,
    };

    let ratePerGram = rateMap[values.purity] || 0;
    if (!ratePerGram && values.purity?.includes("925"))
      ratePerGram = todayRate.silver;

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

  // Handle image deletion
  const handleDeleteImage = async (file) => {
    if (!file.isExisting) {
      const newFileList = imageList.filter((item) => item.uid !== file.uid);
      setImageList(newFileList);
      return;
    }

    try {
      setDeletingImages((prev) => ({ ...prev, [file.uid]: true }));
      const imagePath = file.originalPath;
      const imageName = imagePath.split("/").pop();

      console.log("🗑️ Deleting image:", imageName);
      await api.delete(`/jewellery/${product._id}/images/${imageName}`);

      message.success("Image deleted successfully!");
      const newFileList = imageList.filter((item) => item.uid !== file.uid);
      setImageList(newFileList);
      setExistingImages((prev) => prev.filter((item) => item.uid !== file.uid));
    } catch (err) {
      console.error("❌ Failed to delete image:", err);
      message.error("Failed to delete image. Please try again.");
    } finally {
      setDeletingImages((prev) => ({ ...prev, [file.uid]: false }));
    }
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
        is_hosted:
          formValues.is_hosted === "true" || formValues.is_hosted === true,
      };

      // Append all form fields except images
      Object.keys(productData).forEach((key) => {
        if (key !== "jewellery_images") {
          const value = productData[key];
          if (value === undefined || value === null) return;

          if (Array.isArray(value)) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value);
          }
        }
      });

      // Append NEW image files only (not existing ones)
      const newImages = imageList.filter((file) => !file.isExisting);
      newImages.forEach((file) => {
        if (file.originFileObj) {
          formData.append("jewellery_images", file.originFileObj);
        }
      });

      console.log("📤 Updating product with:", {
        name: productData.name,
        featuresCount: filteredFeatures.length,
        newImageCount: newImages.length,
      });

      const response = await api.patch(`/jewellery/${product._id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      message.success("Product updated successfully!");
      onUpdate(response.data.product);
      onClose();
    } catch (err) {
      console.error("❌ Update failed:", err);
      message.error(
        err.response?.data?.message || "Update failed. Please try again."
      );
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  // Upload properties with custom remove handler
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
      if (file.isExisting) {
        handleDeleteImage(file);
        return false;
      }
      return true;
    },
    customRequest: ({ file, onSuccess }) => {
      setTimeout(() => {
        onSuccess("ok");
      }, 0);
    },
    showUploadList: {
      showRemoveIcon: true,
      showPreviewIcon: true,
      removeIcon: (file) => {
        if (file.isExisting) {
          return (
            <Popconfirm
              title="Delete this image?"
              description="Are you sure you want to delete this image? This action cannot be undone."
              onConfirm={() => handleDeleteImage(file)}
              okText="Yes, Delete"
              cancelText="Cancel"
              okType="danger"
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                size="small"
                danger
                loading={deletingImages[file.uid]}
              />
            </Popconfirm>
          );
        }
        return <CloseOutlined />;
      },
    },
  };

  const handleCancel = () => {
    form.resetFields();
    setImageList([]);
    setExistingImages([]);
    setFeaturesList([""]);
    setPreview({});
    onClose();
  };

  // Count new vs existing images
  const newImagesCount = imageList.filter((file) => !file.isExisting).length;
  const existingImagesCount = imageList.filter(
    (file) => file.isExisting
  ).length;

  if (!product) return null;

  return (
    <Modal
      title={
        <Space>
          <EditOutlined style={{ color: "#d4af37" }} />
          <span style={{ fontSize: "18px", fontWeight: 600 }}>
            Update Product: {product.name}
          </span>
        </Space>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={1400}
      style={{ top: 20 }}
      styles={{ padding: 0 }}
      destroyOnClose
    >
      <div style={{ maxHeight: "80vh", overflowY: "auto", padding: "0 1px" }}>
        {/* Current Product Info */}
        <Card
          size="small"
          style={{
            margin: 16,
            background: "linear-gradient(135deg, #f6ffed 0%, #e6f7ff 100%)",
            border: "1px solid #b7eb8f",
          }}
        >
          <Row gutter={16} align="middle">
            <Col span={4}>
              <Image
                width={60}
                height={60}
                style={{ objectFit: "cover", borderRadius: 8 }}
                src={
                  product.jewellery_images?.[0]
                    ? `${baseUrl}${product.jewellery_images[0]}`
                    : "/no-image.jpg"
                }
                fallback="/no-image.jpg"
                preview={false}
              />
            </Col>
            <Col span={20}>
              <Space direction="vertical" size={2}>
                <Text strong style={{ fontSize: "16px" }}>
                  {product.name}
                </Text>
                <Space size={8} wrap>
                  <Tag color="blue">{product.material}</Tag>
                  <Tag color="volcano">{product.purity}</Tag>
                  <Tag color="gold">{product.jewellery_type?.name}</Tag>
                  <Tag color="cyan">{product.occasion}</Tag>
                  {product.special_collection !== "none" && (
                    <Tag color="purple">{product.special_collection}</Tag>
                  )}
                  <Tag color={product.is_hosted ? "green" : "default"}>
                    {product.is_hosted ? "Hosted" : "Not Hosted"}
                  </Tag>
                  <Tag color={product.jewellery_quantity > 0 ? "green" : "red"}>
                    Stock: {product.jewellery_quantity}
                  </Tag>
                </Space>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Upload Status */}
        {uploading && (
          <div style={{ padding: "0 16px", marginBottom: 16 }}>
            <Alert
              message={`Uploading ${newImagesCount} new images... Please wait`}
              type="info"
              showIcon
              style={{ borderRadius: 12 }}
            />
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          size="large"
          requiredMark="optional"
          style={{ padding: "0 16px" }}
        >
          <Row gutter={24}>
            {/* Left Column - Basic Info */}
            <Col span={12}>
              <Card
                title={
                  <Space>
                    <GoldOutlined style={{ color: "#d4af37" }} />
                    <span>Product Details</span>
                  </Space>
                }
                style={{ marginBottom: 16 }}
                size="small"
              >
                <Form.Item
                  name="name"
                  label="Product Name"
                  rules={[
                    { required: true, message: "Please enter product name" },
                  ]}
                >
                  <Input placeholder="Enter product name" />
                </Form.Item>

                <Form.Item
                  name="jewellery_type"
                  label="Category"
                  rules={[
                    { required: true, message: "Please select category" },
                  ]}
                >
                  <Select placeholder="Select product category">
                    {types.map((t) => (
                      <Option key={t._id} value={t._id}>
                        {t.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item name="jewellery_gender" label="Gender">
                      <Select>
                        <Option value="men">Men</Option>
                        <Option value="women">Women</Option>
                        <Option value="unisex">Unisex</Option>
                        <Option value="kids">Kids</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="plating" label="Plating">
                      <Select>
                        <Option value="none">None</Option>
                        <Option value="gold_plated">Gold Plated</Option>
                        <Option value="rose_gold">Rose Gold</Option>
                        <Option value="rhodium">Rhodium</Option>
                        <Option value="black_rhodium">Black Rhodium</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item name="occasion" label="Occasion">
                      <Select placeholder="Select occasion">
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
                      <Select placeholder="Select collection">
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
                        { max: 2000, message: "Cannot exceed 2000 characters" },
                      ]}
                    >
                      <TextArea
                        rows={5}
                        placeholder="Detailed description of the product..."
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
                        Update key features as bullet points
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
                      />
                    </Form.Item>
                  </Panel>
                </Collapse>

                <Form.Item name="jewellery_quantity" label="Stock Quantity">
                  <InputNumber
                    min={0}
                    style={{ width: "100%" }}
                    placeholder="Enter quantity"
                  />
                </Form.Item>

                <Form.Item
                  name="is_hosted"
                  label="Hosting Status"
                  valuePropName="checked"
                >
                  <Switch
                    checkedChildren="Hosted"
                    unCheckedChildren="Not Hosted"
                  />
                </Form.Item>

                <Form.Item label="Product Images">
                  <div style={{ marginBottom: 8 }}>
                    <Space direction="vertical" size={2}>
                      <Text type="secondary">
                        Add new images (Max 10 total, 10MB each)
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {existingImagesCount} existing + {newImagesCount} new ={" "}
                        {imageList.length}/10 total
                      </Text>
                      <Text
                        type="secondary"
                        style={{ fontSize: 12, color: "#ff4d4f" }}
                      >
                        ⚠️ Deleting existing images is permanent
                      </Text>
                    </Space>
                  </div>
                  <Upload {...uploadProps}>
                    {imageList.length >= 10 ? (
                      <div>
                        <Text type="secondary">Maximum 10 images reached</Text>
                      </div>
                    ) : (
                      <div>
                        <PlusOutlined />
                        <div style={{ marginTop: 8 }}>Upload</div>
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
                    <span>Metal & Pricing</span>
                  </Space>
                }
                style={{ marginBottom: 16 }}
                size="small"
              >
                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item
                      name="material"
                      label="Material"
                      rules={[
                        { required: true, message: "Please select material" },
                      ]}
                    >
                      <Select>
                        <Option value="Gold">Gold</Option>
                        <Option value="Silver">Silver</Option>
                        <Option value="Platinum">Platinum</Option>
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
                      <Select>
                        <Option value="24K">24K</Option>
                        <Option value="22K">22K</Option>
                        <Option value="18K">18K</Option>
                        <Option value="925">925 Silver</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  name="weight"
                  label="Weight (grams)"
                  rules={[{ required: true, message: "Please enter weight" }]}
                >
                  <InputNumber
                    min={0.1}
                    step={0.01}
                    style={{ width: "100%" }}
                    placeholder="0.00"
                  />
                </Form.Item>

                <Divider orientation="left" style={{ margin: "16px 0" }}>
                  Charges & Fees
                </Divider>

                <Row gutter={12}>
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

                <Row gutter={12}>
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

                <Row gutter={12}>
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
                    <Form.Item name="jewellery_quantity" label="Stock Quantity">
                      <InputNumber min={0} style={{ width: "100%" }} />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>

              {/* Live Price Preview */}
              {preview.final > 0 && (
                <Card
                  title="💎 Live Price Preview"
                  style={{
                    background:
                      "linear-gradient(135deg, #fff9e6 0%, #fff1b8 100%)",
                    border: "1px solid #d4af37",
                  }}
                  size="small"
                >
                  <Space
                    direction="vertical"
                    style={{ width: "100%" }}
                    size={8}
                  >
                    <Row justify="space-between">
                      <Text>Base Price:</Text>
                      <Text strong>₹{preview.basePrice?.toLocaleString()}</Text>
                    </Row>
                    <Row justify="space-between">
                      <Text>Making Charges:</Text>
                      <Text strong>₹{preview.making?.toLocaleString()}</Text>
                    </Row>
                    <Row justify="space-between">
                      <Text>Plating Fee:</Text>
                      <Text strong>₹{preview.plating?.toLocaleString()}</Text>
                    </Row>
                    <Row justify="space-between">
                      <Text>Additional Charges:</Text>
                      <Text strong>₹{preview.extra?.toLocaleString()}</Text>
                    </Row>
                    <Divider style={{ margin: "8px 0" }} />
                    <Row justify="space-between">
                      <Text strong>MRP:</Text>
                      <Text strong>₹{preview.mrp?.toLocaleString()}</Text>
                    </Row>
                    <Row justify="space-between">
                      <Text type="success">Discount:</Text>
                      <Text type="success">
                        -₹{preview.discount?.toLocaleString()}
                      </Text>
                    </Row>
                    <Row justify="space-between">
                      <Text>GST ({preview.gstRate}%):</Text>
                      <Text>₹{preview.gst?.toLocaleString()}</Text>
                    </Row>
                    <Divider style={{ margin: "8px 0" }} />
                    <Row justify="space-between">
                      <Text strong style={{ fontSize: "16px" }}>
                        Final Price:
                      </Text>
                      <Text
                        strong
                        style={{ fontSize: "16px", color: "#d4af37" }}
                      >
                        ₹{preview.final?.toLocaleString()}
                      </Text>
                    </Row>
                    {preview.ratePerGram && (
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        Rate: ₹{preview.ratePerGram?.toLocaleString()}/g
                      </Text>
                    )}
                  </Space>
                </Card>
              )}
            </Col>
          </Row>

          {/* Action Buttons */}
          <div
            style={{
              padding: "16px",
              textAlign: "center",
              borderTop: "1px solid #f0f0f0",
              background: "#fafafa",
              marginTop: 16,
            }}
          >
            <Space>
              <Button size="large" onClick={handleCancel} disabled={loading}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                disabled={uploading}
                icon={<EditOutlined />}
                style={{
                  background:
                    "linear-gradient(135deg, #d4af37 0%, #f7ef8a 100%)",
                  border: "none",
                  minWidth: 150,
                }}
              >
                {loading ? "Updating..." : "Update Product"}
              </Button>
            </Space>
            {uploading && (
              <div style={{ marginTop: 8 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Uploading {newImagesCount} new images...
                </Text>
              </div>
            )}
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default UpdateProductModal;
