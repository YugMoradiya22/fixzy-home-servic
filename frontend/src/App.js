import React, { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";

// Eager Home Page Components for instant initial render
import Header from "./Component/header";
import Hero from "./Component/Hero";
import Services from "./Component/service";
import Howwework from "./Component/howitwork";
import Testimonials from "./Component/Testimonials";
import Callaction from "./Component/CallToAction";
import Footer from "./Component/foote";
import ProtectedRoute from "./Component/ProtectedRoute";

import "./App.css";

// Lazy-loaded Secondary Pages (reduces initial JS bundle & lag)
const Stafflogin = lazy(() => import("./Component/staff"));
const Customerlogin = lazy(() => import("./Component/Customerpanel"));
const BookingCus = lazy(() => import("./Component/Bookingcus"));
const MyBookings = lazy(() => import("./Component/MyBookings"));
const Servicesbooking = lazy(() => import("./Component/servicepage"));
const AssignJobs = lazy(() => import("./Component/assign_job"));
const StaffPage = lazy(() => import("./Component/staffpage"));
const Struct = lazy(() => import("./Component/AdminStruc"));
const BookingAdmin = lazy(() => import("./Component/bookingadmin"));
const ServiceAdmin = lazy(() => import("./Component/serviceadmin"));
const StructCustomer = lazy(() => import("./Component/Customeradmin"));
const StaffAdmin = lazy(() => import("./Component/Staffadmin"));
const Admincheck = lazy(() => import("./Component/newadminpassword"));

function HomePage() {
  return (
    <div className="fixzy-home-page">
      <div className="home-hero-shell">
        <Header />
        <Hero />
      </div>
      <Services />
      <Howwework />
      <Testimonials />
      <Callaction />
      <Footer />
    </div>
  );
}

function PageLoader() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        color: "#e2e8f0",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 600,
      }}
    >
      Loading Fixzy...
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Home Page */}
        <Route path="/" element={<HomePage />} />

        {/* Login & Register Pages */}
        <Route path="/stafflogin" element={<Stafflogin />} />
        <Route path="/customerlogin" element={<Customerlogin />} />
        <Route path="/register" element={<Customerlogin defaultMode="register" />} />
        <Route path="/Admincheck" element={<Admincheck />} />

        {/* Protected Customer Routes */}
        <Route
          path="/book-now"
          element={
            <ProtectedRoute userType="customer">
              <BookingCus />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book-booking"
          element={
            <ProtectedRoute userType="customer">
              <BookingCus />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book-service"
          element={
            <ProtectedRoute userType="customer">
              <Servicesbooking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute userType="customer">
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* Protected Staff Routes */}
        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute userType="staff">
              <StaffPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Assign-roles"
          element={
            <ProtectedRoute userType="admin">
              <AssignJobs />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute userType="admin">
              <Struct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute userType="admin">
              <BookingAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/service"
          element={
            <ProtectedRoute userType="admin">
              <ServiceAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/customer"
          element={
            <ProtectedRoute userType="admin">
              <StructCustomer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute userType="admin">
              <StaffAdmin />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}

export default App;
