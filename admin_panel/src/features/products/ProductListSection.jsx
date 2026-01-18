// src/features/products/ProductListSection.jsx - CORRECTED VERSION
import { useState, useEffect } from "react";
import {
  Card,
  Table,
  Image,
  Tag,
  Button,
  Popconfirm,
  message,
  Space,
  Typography,
  Input,
  Select,
  Row,
  Col,
  Switch,
  Tooltip,
  Modal,
  Pagination,
  Spin,
  Alert,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  GlobalOutlined,
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import api from "../../api/api.jsx";
import UpdateProductModal from "./UpdateProductModal";

const { Title, Text } = Typography;
const { Option } = Select;

const ProductListSection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterHosting, setFilterHosting] = useState("all");
  const [filterMaterial, setFilterMaterial] = useState("all");
  const [filterPurity, setFilterPurity] = useState("all");
  const [updatingHosting, setUpdatingHosting] = useState({});
  const [editingProduct, setEditingProduct] = useState(null);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Add jewellery types state
  const [jewelleryTypes, setJewelleryTypes] = useState([]);

  // Pagination state
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
  });

  // Filter options state
  const [filterOptions, setFilterOptions] = useState({
    jewellery_types: [],
    materials: [],
    purities: [],
    hosting_status: { hosted: 0, not_hosted: 0, all: 0 },
  });

  // Build API params from current state
  const buildApiParams = () => {
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      sort_by: "createdAt",
      sort_order: "desc",
    };

    // Add search filter
    if (searchText) {
      params.search = searchText;
    }

    // Add type filter
    if (filterType !== "all") {
      params.jewellery_type = filterType;
    }

    // Add hosting filter
    if (filterHosting !== "all") {
      params.is_hosted = filterHosting === "hosted";
    }

    // Add material filter
    if (filterMaterial !== "all") {
      params.material = filterMaterial;
    }

    // Add purity filter
    if (filterPurity !== "all") {
      params.purity = filterPurity;
    }

    return params;
  };

  // Fetch products with pagination and filters
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = buildApiParams();

      const res = await api.get("/jewellery", { params });
      console.log("🔄 API Response:", res.data);

      if (res.data.success) {
        setProducts(res.data.data.products || []);
        setPagination((prev) => ({
          ...prev,
          total: res.data.data.pagination.totalCount,
          current: res.data.data.pagination.currentPage,
        }));

        // Debug first product's jewellery_type
        if (res.data.data.products && res.data.data.products.length > 0) {
          console.log(
            "🔍 First product jewellery_type:",
            res.data.data.products[0].jewellery_type
          );
        }
      }
    } catch (err) {
      console.error("❌ API Error:", err);
      message.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // Fetch jewellery types
  const fetchJewelleryTypes = async () => {
    try {
      const res = await api.get("/jewellery-types");
      if (res.data.success) {
        setJewelleryTypes(res.data.types || []);
        console.log("📊 Jewellery types loaded:", res.data.types);
      }
    } catch (err) {
      console.error("❌ Jewellery types error:", err);
      // Fallback: if endpoint doesn't exist, we'll handle it in the filter
    }
  };

  // Fetch filter options
  const fetchFilterOptions = async () => {
    setFiltersLoading(true);
    try {
      const res = await api.get("/jewellery/filters/options");
      if (res.data.success) {
        setFilterOptions(res.data.data);
      }
    } catch (err) {
      console.error("❌ Filter options error:", err);
      message.error("Failed to load filter options");
    } finally {
      setFiltersLoading(false);
    }
  };

  // Handle pagination change
  const handlePaginationChange = (page, pageSize) => {
    setPagination((prev) => ({
      ...prev,
      current: page,
      pageSize: pageSize,
    }));
  };

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPagination((prev) => ({ ...prev, current: 1 }));
      fetchProducts();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchText, filterType, filterHosting, filterMaterial, filterPurity]);

  // Handle page size change
  useEffect(() => {
    fetchProducts();
  }, [pagination.current, pagination.pageSize]);

  // Initial load
  useEffect(() => {
    fetchProducts();
    fetchFilterOptions();
    fetchJewelleryTypes();
  }, []);

  // Auto refresh when boss updates daily rate
  useEffect(() => {
    const handleRateUpdate = () => {
      setPagination((prev) => ({ ...prev, current: 1 }));
      fetchProducts();
    };
    window.addEventListener("dailyRateUpdated", handleRateUpdate);
    return () =>
      window.removeEventListener("dailyRateUpdated", handleRateUpdate);
  }, []);

  // Handle hosting status toggle
  const handleHostingToggle = async (productId, currentStatus) => {
    try {
      setUpdatingHosting((prev) => ({ ...prev, [productId]: true }));

      const newStatus = !currentStatus;
      await api.patch(`/jewellery/${productId}/hosting`, {
        is_hosted: newStatus,
      });

      message.success(
        `Product ${newStatus ? "hosted" : "unhosted"} successfully!`
      );
      fetchProducts();
      fetchFilterOptions();
    } catch (err) {
      console.error("❌ Hosting update error:", err);
      message.error("Failed to update hosting status");
    } finally {
      setUpdatingHosting((prev) => ({ ...prev, [productId]: false }));
    }
  };

  // Handle image preview
  const handleImagePreview = (product, imageUrl) => {
    const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
    const fullImageUrl = `${baseUrl}${imageUrl}`;

    setSelectedProduct(product);
    setSelectedImage(fullImageUrl);
    setImagePreviewVisible(true);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchText("");
    setFilterType("all");
    setFilterHosting("all");
    setFilterMaterial("all");
    setFilterPurity("all");
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Calculate stats
  const hostedCount = filterOptions.hosting_status?.hosted || 0;
  const notHostedCount = filterOptions.hosting_status?.not_hosted || 0;
  const totalCount = filterOptions.hosting_status?.all || 0;

  // Get type name for display
  const getTypeName = (typeId) => {
    const type = jewelleryTypes.find((t) => t._id === typeId);
    return type?.name || `Type ${typeId}`;
  };

  // Columns definition - FIXED
  const columns = [
    {
      title: "Images",
      dataIndex: "image_versions",
      key: "images",
      render: (imageVersions, record) => {
        const imagesToShow = (
          imageVersions?.length > 0
            ? imageVersions
            : record.jewellery_images?.map((img) => ({
                thumbnail: img,
                compressed: img,
              })) || []
        ).filter((img) => img && (img.thumbnail || img.compressed));

        return (
          <Space size={4} wrap>
            {imagesToShow.slice(0, 3).map((img, index) => {
              const imageUrl = img?.thumbnail || img?.compressed;

              if (!imageUrl) {
                return (
                  <div
                    key={index}
                    style={{
                      width: 50,
                      height: 50,
                      background: "#f0f0f0",
                      borderRadius: 6,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      color: "#999",
                    }}
                  >
                    No Img
                  </div>
                );
              }

              const baseUrl =
                import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
              const fullImageUrl = `${baseUrl}${imageUrl}`;

              return (
                <Tooltip key={index} title="Click to view larger image">
                  <div
                    style={{
                      position: "relative",
                      cursor: "pointer",
                      border: "1px solid #f0f0f0",
                      borderRadius: 6,
                      overflow: "hidden",
                    }}
                    onClick={() =>
                      handleImagePreview(
                        record,
                        img.compressed || img.thumbnail
                      )
                    }
                  >
                    <Image
                      width={50}
                      height={50}
                      style={{
                        objectFit: "cover",
                        transition: "transform 0.2s",
                      }}
                      src={fullImageUrl}
                      fallback="/no-image.jpg"
                      preview={false}
                      onError={(e) => {
                        console.error("❌ Image failed to load:", {
                          url: fullImageUrl,
                          imageData: img,
                        });
                        e.target.src = "/no-image.jpg";
                      }}
                      placeholder={
                        <div
                          style={{
                            width: 50,
                            height: 50,
                            background: "#f0f0f0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            color: "#999",
                          }}
                        >
                          Loading
                        </div>
                      }
                    />
                    {index === 2 && imagesToShow.length > 3 && (
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: "rgba(0,0,0,0.6)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontSize: 12,
                          fontWeight: "bold",
                        }}
                      >
                        +{imagesToShow.length - 3}
                      </div>
                    )}
                  </div>
                </Tooltip>
              );
            })}
            {imagesToShow.length === 0 && (
              <div
                style={{
                  width: 50,
                  height: 50,
                  background: "#f0f0f0",
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  color: "#999",
                }}
              >
                No Image
              </div>
            )}
          </Space>
        );
      },
      width: 180,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <Space direction="vertical" size={2}>
          <strong>{text || "—"}</strong>
          {record.sku && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              SKU: {record.sku}
            </Text>
          )}
        </Space>
      ),
      sorter: false,
    },
    {
      title: "Type",
      dataIndex: "jewellery_type",
      key: "type",
      render: (jewelleryType, record) => {
        // jewelleryType can be either an object {_id, name} or just the ID string
        const typeName =
          jewelleryType?.name || getTypeName(jewelleryType) || "—";
        return <Tag color="gold">{typeName}</Tag>;
      },
    },
    {
      title: "Metal & Purity",
      key: "metal",
      render: (_, record) => (
        <Space direction="vertical" size={4}>
          <Space>
            <Tag color="blue">{record.material || "—"}</Tag>
            <Tag color="volcano">{record.purity || "—"}</Tag>
          </Space>
          {record.plating && record.plating !== "none" && (
            <Tag color="purple">Plated: {record.plating.replace("_", " ")}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Weight",
      dataIndex: "weight",
      key: "weight",
      render: (w) => <strong>{w ? `${w}g` : "—"}</strong>,
      sorter: false,
      width: 100,
    },
    {
      title: "Live Price",
      key: "price",
      render: (_, record) => {
        const p = record.price;
        const finalPrice = p?.final || p?.finalPrice || 0;
        const mrpPrice = p?.mrp || 0;
        const rateUsed = p?.rateUsed || 0;
        const message = p?.message;
        const hasValidPrice = p && finalPrice > 0;

        if (!hasValidPrice) {
          return (
            <Space direction="vertical" size={4}>
              <Tag color="red" style={{ fontWeight: "bold", margin: 0 }}>
                {message || "Rate not set"}
              </Tag>
              {record.weight && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Weight: {record.weight}g
                </Text>
              )}
            </Space>
          );
        }

        return (
          <Space direction="vertical" size={4}>
            {mrpPrice > finalPrice && (
              <Text delete style={{ color: "#999", fontSize: 12 }}>
                MRP: ₹{Number(mrpPrice).toLocaleString("en-IN")}
              </Text>
            )}
            {p.discount > 0 && (
              <Text type="success" style={{ fontSize: 12 }}>
                -₹{Number(p.discount).toLocaleString("en-IN")} off
              </Text>
            )}
            <Text
              style={{ fontSize: 16, fontWeight: "bold", color: "#d4af37" }}
            >
              ₹{Number(finalPrice).toLocaleString("en-IN")}
            </Text>
            <Space size={4} style={{ fontSize: 10 }}>
              <Text type="secondary">{record.weight}g</Text>
              <Text type="secondary">•</Text>
              <Text type="secondary">
                @ ₹{Number(rateUsed).toLocaleString("en-IN")}/g
              </Text>
            </Space>
            {p.makingCharges === 0 &&
              p.gst === 0 &&
              p.additionalCharges === 0 && (
                <Text type="secondary" style={{ fontSize: 10 }}>
                  Base price only
                </Text>
              )}
          </Space>
        );
      },
      width: 180,
    },
    {
      title: "Hosting",
      key: "hosting",
      render: (_, record) => (
        <Tooltip title={record.is_hosted ? "Click to unhost" : "Click to host"}>
          <Switch
            checked={record.is_hosted}
            loading={updatingHosting[record._id]}
            onChange={() => handleHostingToggle(record._id, record.is_hosted)}
            checkedChildren={<CheckOutlined />}
            unCheckedChildren={<CloseOutlined />}
            style={{
              backgroundColor: record.is_hosted ? "#52c41a" : "#d9d9d9",
            }}
          />
        </Tooltip>
      ),
      width: 100,
    },
    {
      title: "Stock",
      dataIndex: "jewellery_quantity",
      key: "stock",
      render: (quantity) => {
        const q = quantity || 0;
        let color = "red";
        let text = "Out of stock";

        if (q > 10) {
          color = "green";
          text = `${q} in stock`;
        } else if (q > 0) {
          color = "orange";
          text = `Only ${q} left`;
        }

        return <Tag color={color}>{text}</Tag>;
      },
      width: 120,
    },
    {
      title: "Actions",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            type="primary"
            ghost
            icon={<EditOutlined />}
            onClick={() => {
              setEditingProduct(record);
              setUpdateModalVisible(true);
            }}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete this product?"
            description="Are you sure you want to delete this product? This action cannot be undone."
            onConfirm={() => handleDelete(record._id)}
            okText="Yes, Delete"
            cancelText="Cancel"
            okType="danger"
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
      width: 150,
      fixed: "right",
    },
  ];

  // Handle delete product
  const handleDelete = async (id) => {
    try {
      await api.delete(`/jewellery/${id}`);
      message.success("Product deleted");
      fetchProducts();
      fetchFilterOptions();
    } catch (err) {
      message.error("Delete failed");
    }
  };

  return (
    <>
      <Card
        style={{
          margin: 24,
          borderRadius: 12,
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Title
            level={2}
            style={{ color: "#d4af37", marginBottom: 8, fontWeight: 700 }}
          >
            Jewellery Product Inventory
          </Title>
          <Text type="secondary">
            Live pricing based on today's gold & silver rates
          </Text>
        </div>

        {/* Advanced Filters */}
        <Card
          title={
            <Space>
              <FilterOutlined />
              <span>Filters & Search</span>
              <Button
                size="small"
                type="link"
                onClick={handleResetFilters}
                icon={<ReloadOutlined />}
              >
                Reset All
              </Button>
            </Space>
          }
          style={{ marginBottom: 24 }}
          size="small"
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <Input
                placeholder="Search by name, description, SKU..."
                prefix={<SearchOutlined />}
                size="large"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder="Product Type"
                size="large"
                style={{ width: "100%" }}
                value={filterType}
                onChange={setFilterType}
                loading={filtersLoading}
                allowClear
                onClear={() => setFilterType("all")}
              >
                <Option value="all">All Types ({totalCount})</Option>
                {filterOptions.jewellery_types?.map((typeId) => (
                  <Option key={typeId} value={typeId}>
                    {getTypeName(typeId)}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="Material"
                size="large"
                style={{ width: "100%" }}
                value={filterMaterial}
                onChange={setFilterMaterial}
                loading={filtersLoading}
                allowClear
                onClear={() => setFilterMaterial("all")}
              >
                <Option value="all">All Materials</Option>
                {filterOptions.materials?.map((material) => (
                  <Option key={material} value={material}>
                    {material}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="Purity"
                size="large"
                style={{ width: "100%" }}
                value={filterPurity}
                onChange={setFilterPurity}
                loading={filtersLoading}
                allowClear
                onClear={() => setFilterPurity("all")}
              >
                <Option value="all">All Purity</Option>
                {filterOptions.purities?.map((purity) => (
                  <Option key={purity} value={purity}>
                    {purity}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="Hosting Status"
                size="large"
                style={{ width: "100%" }}
                value={filterHosting}
                onChange={setFilterHosting}
                allowClear
                onClear={() => setFilterHosting("all")}
              >
                <Option value="all">All Status ({totalCount})</Option>
                <Option value="hosted">
                  <Space>
                    <GlobalOutlined style={{ color: "#52c41a" }} />
                    Hosted ({hostedCount})
                  </Space>
                </Option>
                <Option value="not_hosted">
                  <Space>
                    <CloseOutlined style={{ color: "#ff4d4f" }} />
                    Not Hosted ({notHostedCount})
                  </Space>
                </Option>
              </Select>
            </Col>
          </Row>
        </Card>

        {/* Stats */}
        <div style={{ marginBottom: 16 }}>
          <Space wrap>
            <Tag color="blue">Total: {pagination.total} products</Tag>
            <Tag color="green">Showing: {products.length} products</Tag>
            <Tag color="success">
              <GlobalOutlined /> Hosted: {hostedCount}
            </Tag>
            <Tag color="default">Not Hosted: {notHostedCount}</Tag>
            {searchText && <Tag color="orange">Search: "{searchText}"</Tag>}
            {filterType !== "all" && (
              <Tag color="purple">Type: {getTypeName(filterType)}</Tag>
            )}
            {filterHosting !== "all" && (
              <Tag color="cyan">
                Hosting:{" "}
                {filterHosting === "hosted" ? "Hosted Only" : "Not Hosted Only"}
              </Tag>
            )}
            {filterMaterial !== "all" && (
              <Tag color="magenta">Material: {filterMaterial}</Tag>
            )}
            {filterPurity !== "all" && (
              <Tag color="orange">Purity: {filterPurity}</Tag>
            )}
          </Space>
        </div>

        {/* Products Table */}
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={products.map((p) => ({ ...p, key: p._id }))}
            rowKey="_id"
            loading={loading}
            pagination={false}
            scroll={{ x: 1400 }}
            locale={{
              emptyText: (
                <div style={{ padding: 40, textAlign: "center" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
                  <Text style={{ fontSize: 16 }}>No products found</Text>
                  <br />
                  <Text type="secondary">
                    {searchText ||
                    filterType !== "all" ||
                    filterHosting !== "all"
                      ? "Try changing your search or filter"
                      : "Add your first jewellery product to get started"}
                  </Text>
                </div>
              ),
            }}
            style={{ borderRadius: 8, overflow: "hidden" }}
          />
        </Spin>

        {/* Custom Pagination */}
        {products.length > 0 && (
          <div
            style={{
              marginTop: 24,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text type="secondary">
              Showing {(pagination.current - 1) * pagination.pageSize + 1} to{" "}
              {Math.min(
                pagination.current * pagination.pageSize,
                pagination.total
              )}{" "}
              of {pagination.total} products
            </Text>
            <Pagination
              current={pagination.current}
              pageSize={pagination.pageSize}
              total={pagination.total}
              onChange={handlePaginationChange}
              showSizeChanger
              showQuickJumper
              showTotal={(total, range) =>
                `${range[0]}-${range[1]} of ${total} items`
              }
              pageSizeOptions={["10", "20", "50", "100"]}
            />
          </div>
        )}

        {/* Refresh Button */}
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Button
            type="dashed"
            onClick={() => {
              fetchProducts();
              fetchFilterOptions();
              fetchJewelleryTypes();
            }}
            loading={loading}
            icon={<ReloadOutlined />}
          >
            Refresh Data
          </Button>
        </div>

        {/* Update Product Modal */}
        <UpdateProductModal
          product={editingProduct}
          visible={updateModalVisible}
          onClose={() => {
            setUpdateModalVisible(false);
            setEditingProduct(null);
          }}
          onUpdate={(updatedProduct) => {
            fetchProducts();
            fetchFilterOptions();
            message.success("Product updated successfully!");
          }}
          key={editingProduct?._id || "modal"}
        />
      </Card>

      {/* Image Preview Modal */}
      <Modal
        open={imagePreviewVisible}
        onCancel={() => setImagePreviewVisible(false)}
        footer={null}
        width={800}
        centered
      >
        {selectedProduct && (
          <div style={{ textAlign: "center" }}>
            <Title level={4} style={{ marginBottom: 16 }}>
              {selectedProduct.name}
            </Title>
            <Image
              width="100%"
              style={{
                maxHeight: "60vh",
                objectFit: "contain",
                borderRadius: 8,
              }}
              src={selectedImage}
              fallback="/no-image.jpg"
            />
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">Click outside or press ESC to close</Text>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default ProductListSection;
