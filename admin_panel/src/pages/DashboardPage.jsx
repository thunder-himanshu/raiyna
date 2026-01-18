// src/pages/DashboardPage.jsx - FINAL VERSION
import { Routes, Route } from "react-router-dom";
import MainLayout from "../components/Layout.jsx";
import EmployeeSection from "../features/employees/EmployeeSection.jsx";
import JewelleryTypeSection from "../features/jewellery-types/JewelleryTypeSection.jsx";
import ProductFormSection from "../features/products/ProductFormSection.jsx";
import WelcomeEmployee from "../features/common/WelcomeEmployee.jsx";
import DailyRateSection from "../features/daily-rates/DailyRateSection.jsx";
import ProductListSection from "../features/products/ProductListSection.jsx";
import MasterDataSection from "../features/master/MasterDataSection.jsx";
import { getUser } from "../utils/auth.jsx";

const DashboardPage = () => {
  const user = getUser();

  // EMPLOYEE → Only Welcome + Add Product
  if (user.role === "employee") {
    return (
      <MainLayout>
        <Routes>
          <Route path="/add-product" element={<ProductFormSection />} />
          <Route path="/products" element={<ProductListSection />} />
          <Route path="*" element={<WelcomeEmployee />} /> {/* Default */}
        </Routes>
      </MainLayout>
    );
  }

  // BOSS → Full Access
  return (
    <MainLayout>
      <Routes>
        <Route path="/employees" element={<EmployeeSection />} />
        <Route path="/masters" element={<MasterDataSection />} />
        <Route path="/daily-rates" element={<DailyRateSection />} />
        <Route path="/add-product" element={<ProductFormSection />} />
        <Route path="/products" element={<ProductListSection />} />
        <Route path="*" element={<EmployeeSection />} />{" "}
        {/* Default to employees */}
      </Routes>
    </MainLayout>
  );
};

export default DashboardPage;
